import hashlib
import secrets

from pwdlib import PasswordHash

# Argon2id with pwdlib's recommended parameters.
password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(password: str, hashed: str) -> tuple[bool, str | None]:
    """Returns (valid, new_hash). new_hash is set when parameters changed and should be stored."""
    return password_hash.verify_and_update(password, hashed)


# Used to keep login timing similar whether or not the email exists.
DUMMY_HASH = hash_password(secrets.token_urlsafe(16))


def new_session_token() -> tuple[str, str]:
    """Returns (token for the cookie, id to store). Only the hash ever touches the database."""
    token = secrets.token_urlsafe(32)
    return token, hash_token(token)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()
