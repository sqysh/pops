/**
 * The gala theme's "Bubbles" artistic touch: pearl bubbles and gold music notes
 * drifting behind a section. Copied from the original Bubbles Bash page. Decorative only.
 */
export function GalaBubbles() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="absolute top-10 left-[15%] w-24 h-24 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.8),rgba(255,252,240,0.4),rgba(255,255,255,0.1))] shadow-[0_0_30px_rgba(255,255,255,0.3),inset_-8px_-8px_16px_rgba(255,255,255,0.6),inset_8px_8px_16px_rgba(255,252,240,0.2)] border border-white/30 [--dx:10px] [--dy:-20px] [--dur:8s] animate-bash-float motion-reduce:animate-none" />
      <div className="absolute top-32 right-[12%] w-32 h-32 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.85),rgba(255,252,240,0.5),rgba(255,255,255,0.1))] shadow-[0_0_40px_rgba(255,255,255,0.4),inset_-10px_-10px_20px_rgba(255,255,255,0.7),inset_10px_10px_20px_rgba(255,252,240,0.2)] border border-white/40 [--dx:-15px] [--dy:15px] [--dur:10s] animate-bash-float motion-reduce:animate-none" />
      <div className="absolute bottom-20 left-[10%] w-28 h-28 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.8),rgba(255,250,230,0.4),rgba(255,255,255,0.1))] shadow-[0_0_35px_rgba(255,255,255,0.35),inset_-9px_-9px_18px_rgba(255,255,255,0.65),inset_9px_9px_18px_rgba(255,250,230,0.2)] border border-white/35 [--dx:20px] [--dy:-25px] [--dur:12s] animate-bash-float motion-reduce:animate-none" />
      <div className="absolute bottom-40 right-[20%] w-20 h-20 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.75),rgba(255,252,240,0.4),rgba(255,255,255,0.1))] shadow-[0_0_25px_rgba(255,255,255,0.3),inset_-7px_-7px_14px_rgba(255,255,255,0.6),inset_7px_7px_14px_rgba(255,252,240,0.2)] border border-white/30 [--dx:-10px] [--dy:20px] [--dur:9s] animate-bash-float motion-reduce:animate-none" />
      <div className="absolute top-[25%] left-[25%] w-12 h-12 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.9),rgba(255,252,240,0.5),rgba(255,255,255,0.15))] shadow-[0_0_20px_rgba(255,255,255,0.4),inset_-5px_-5px_10px_rgba(255,255,255,0.7)] border border-white/40 [--dy:-15px] opacity-50 [--o-mid:0.8] [--dur:6s] animate-bash-float-fade motion-reduce:animate-none" />
      <div className="absolute top-[60%] right-[30%] w-10 h-10 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.85),rgba(255,252,240,0.45),rgba(255,255,255,0.1))] shadow-[0_0_18px_rgba(255,255,255,0.35),inset_-4px_-4px_8px_rgba(255,255,255,0.65)] border border-white/35 [--dy:10px] opacity-40 [--o-mid:0.7] [--dur:7s] animate-bash-float-fade motion-reduce:animate-none" />
      <div className="absolute bottom-[30%] left-[35%] w-14 h-14 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.9),rgba(255,250,230,0.5),rgba(255,255,255,0.15))] shadow-[0_0_22px_rgba(255,255,255,0.4),inset_-6px_-6px_12px_rgba(255,255,255,0.7)] border border-white/40 [--dy:-12px] opacity-50 [--o-mid:0.8] [--dur:8s] animate-bash-float-fade motion-reduce:animate-none" />
      <div className="absolute top-[15%] right-[40%] w-6 h-6 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.95),rgba(255,252,240,0.6),rgba(255,255,255,0.2))] shadow-[0_0_12px_rgba(255,255,255,0.5),inset_-3px_-3px_6px_rgba(255,255,255,0.8)] border border-white/50" />
      <div className="absolute top-[45%] left-[20%] w-5 h-5 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.9),rgba(255,252,240,0.55),rgba(255,255,255,0.15))] shadow-[0_0_10px_rgba(255,255,255,0.45),inset_-2px_-2px_5px_rgba(255,255,255,0.75)] border border-white/45" />
      <div className="absolute bottom-[25%] right-[15%] w-8 h-8 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.9),rgba(255,250,230,0.5),rgba(255,255,255,0.15))] shadow-[0_0_15px_rgba(255,255,255,0.45),inset_-4px_-4px_8px_rgba(255,255,255,0.75)] border border-white/45" />
      <div className="absolute top-[20%] right-[25%] text-4xl opacity-40 text-gold drop-shadow-[0_0_10px_color-mix(in_srgb,var(--color-gold)_50%,transparent)] [--dy:-10px] [--rot:10deg] [--dur:5s] animate-bash-float motion-reduce:animate-none">
        ♪
      </div>
      <div className="absolute bottom-[35%] left-[18%] text-3xl opacity-30 text-gold drop-shadow-[0_0_10px_color-mix(in_srgb,var(--color-gold)_50%,transparent)] [--dy:15px] [--rot:-15deg] [--dur:6s] animate-bash-float motion-reduce:animate-none">
        ♫
      </div>
      <div className="absolute bottom-[15%] right-[35%] text-2xl opacity-35 text-gold drop-shadow-[0_0_10px_color-mix(in_srgb,var(--color-gold)_50%,transparent)] [--dy:-8px] [--rot:12deg] [--dur:7s] animate-bash-float motion-reduce:animate-none">
        ♪
      </div>
    </div>
  )
}
