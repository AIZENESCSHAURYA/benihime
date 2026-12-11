import { Brand } from "@/components/shell/brand";

/**
 * Sign-in pages echo the welcome gateway (§56): a dark atmospheric panel split from an ivory
 * panel by a diagonal sakura light line. The intro film itself comes in the cinematic-entry phase.
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div
        aria-hidden
        className="relative hidden overflow-hidden bg-obsidian lg:block"
        style={{ clipPath: "polygon(0 0, 100% 0, 88% 100%, 0 100%)" }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(70% 55% at 30% 25%, rgb(242 167 188 / 0.35), transparent 65%), radial-gradient(60% 50% at 80% 90%, rgb(200 36 60 / 0.4), transparent 70%), linear-gradient(170deg, #38232f, #171317 75%)",
          }}
        />
        <span
          lang="ja"
          className="absolute -bottom-10 left-8 font-jp text-[22rem] leading-none font-bold text-white/[0.05]"
        >
          紅
        </span>
        <div className="absolute bottom-14 left-12 max-w-sm space-y-3 text-white">
          <p className="font-display text-[2.75rem] leading-[1.05]">Stories, characters, manga and episodes.</p>
          <p className="text-white/60">One studio for everything you create.</p>
        </div>
        {/* Diagonal light line */}
        <div className="absolute inset-y-0 right-0 w-px origin-top bg-gradient-to-b from-sakura via-rose to-transparent shadow-[0_0_24px_4px_rgb(242_167_188/0.45)]" />
      </div>

      <div className="relative flex flex-col bg-ivory px-6 py-8 sm:px-12">
        <div aria-hidden className="absolute top-0 right-0 size-96 rounded-full bg-sakura/20 blur-3xl" />
        <Brand prefetch={false} className="relative" />
        <main className="relative mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
