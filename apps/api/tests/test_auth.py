import uuid

from httpx import AsyncClient


def creds() -> dict[str, str]:
    return {
        "email": f"Aoi-{uuid.uuid4().hex[:8]}@Example.com",
        "display_name": "Aoi",
        "password": "correct horse battery",
    }


async def test_signup_sets_session_and_me_works(client: AsyncClient) -> None:
    body = creds()
    r = await client.post("/auth/signup", json=body)
    assert r.status_code == 201
    assert r.json()["email"] == body["email"].lower()
    set_cookie = r.headers["set-cookie"]
    assert "bh_session=" in set_cookie
    assert "HttpOnly" in set_cookie
    assert "samesite=lax" in set_cookie.lower()

    me = await client.get("/auth/me")
    assert me.status_code == 200
    assert me.json()["display_name"] == "Aoi"
    assert "password_hash" not in me.json()


async def test_me_requires_session(client: AsyncClient) -> None:
    assert (await client.get("/auth/me")).status_code == 401


async def test_duplicate_email_is_rejected_case_insensitively(client: AsyncClient) -> None:
    body = creds()
    assert (await client.post("/auth/signup", json=body)).status_code == 201
    client.cookies.clear()
    dup = {**body, "email": body["email"].upper()}
    assert (await client.post("/auth/signup", json=dup)).status_code == 409


async def test_login_logout_flow(client: AsyncClient) -> None:
    body = creds()
    await client.post("/auth/signup", json=body)
    client.cookies.clear()

    bad = await client.post("/auth/login", json={"email": body["email"], "password": "wrong-pass"})
    assert bad.status_code == 401
    unknown = await client.post(
        "/auth/login", json={"email": "nobody@example.com", "password": "whatever-123"}
    )
    assert unknown.status_code == 401
    assert bad.json()["detail"] == unknown.json()["detail"]  # no account enumeration

    ok = await client.post(
        "/auth/login", json={"email": body["email"], "password": body["password"]}
    )
    assert ok.status_code == 200
    assert (await client.get("/auth/me")).status_code == 200

    token = client.cookies.get("bh_session")
    assert (await client.post("/auth/logout")).status_code == 204
    # The server-side session is gone, even if someone kept the old cookie.
    client.cookies.set("bh_session", token)
    assert (await client.get("/auth/me")).status_code == 401


async def test_signup_validates_input(client: AsyncClient) -> None:
    r = await client.post(
        "/auth/signup", json={"email": "not-an-email", "display_name": " ", "password": "short"}
    )
    assert r.status_code == 422
