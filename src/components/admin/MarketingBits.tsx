import { useMemo } from "react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { renderBlocks, newBlock, DEFAULT_STYLE, type EmailDesign } from "@/lib/email-design";
import { SAMPLE_CONTACT } from "@/lib/marketing";

export async function createCampaign(opts: { name?: string; subject?: string; design?: EmailDesign } = {}) {
  const { data: s } = await supabase.from("mkt_settings").select("default_from_name,default_reply_to").eq("id", 1).maybeSingle();
  const design: EmailDesign = opts.design ?? { v: 2, preheader: "", style: DEFAULT_STYLE, blocks: [newBlock("header"), newBlock("heading"), newBlock("text"), newBlock("button"), newBlock("footer")] };
  const { data, error } = await supabase.from("mkt_campaigns").insert({
    name: opts.name ?? `Campaign ${format(new Date(), "d MMM yyyy")}`, subject: opts.subject ?? "", design: design as never,
    from_name: s?.default_from_name ?? "Yarra Executive Cars", reply_to: s?.default_reply_to ?? "",
  }).select("id").single();
  if (error) throw error;
  return data.id;
}


export function Thumb({ name, design, onPick, sub }: { name: string; design: EmailDesign; onPick: () => void; sub?: string }) {
  const html = useMemo(() => renderBlocks(design, SAMPLE_CONTACT), [design]);
  return (
    <button onClick={onPick} className="group block w-full overflow-hidden rounded-2xl border border-primary/20 bg-card text-left transition-all duration-500 hover:-translate-y-1 hover:border-primary hover:shadow-lg">
      <div className="relative h-52 overflow-hidden bg-[#EEF4F7]"><iframe title={name} srcDoc={html} tabIndex={-1} className="pointer-events-none absolute left-0 top-0 h-[1300px] w-[650px] origin-top-left scale-[0.38] border-0" /></div>
      <div className="border-t border-primary/10 px-3 py-2.5"><p className="truncate text-sm text-foreground">{name}</p>{sub && <p className="text-[0.65rem] text-foreground/50">{sub}</p>}</div>
    </button>
  );
}

