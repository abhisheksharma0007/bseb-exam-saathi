import { useQuery } from "@tanstack/react-query";
import { boardsQuery } from "@/lib/academics";
import { useState } from "react";
import { Check, ChevronDown, Globe2, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { filterBoards, NATIONAL_BOARDS } from "@/lib/board-picker";

export function BoardSelect({ value, onChange, all = false, label = "बोर्ड", id }: { value: string; onChange: (value: string) => void; all?: boolean; label?: string; id?: string }) {
  const boards = useQuery(boardsQuery);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const selected = boards.data?.find((b) => b.code === value);
  const rows = filterBoards(boards.data ?? [], search, group);
  const choose = (code: string) => { onChange(code); setOpen(false); };
  return <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (v) { setSearch(""); setGroup("all"); } }}>
    <DialogTrigger asChild><Button id={id} type="button" variant="outline" aria-label={label} aria-haspopup="dialog" disabled={boards.isPending} className="h-auto min-h-12 w-full min-w-0 justify-between gap-3 bg-card px-3 py-2 text-left">
      <span className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary-soft text-primary"><Globe2 className="h-5 w-5" /></span><span className="min-w-0 whitespace-normal"><span className="block font-bold">{selected?.name_hi ?? (boards.isPending ? "बोर्ड लोड हो रहे हैं…" : all && !value ? "सभी बोर्ड" : "अपना बोर्ड चुनें")}</span>{selected && <span className="block text-xs font-normal text-muted-foreground">{selected.code} · {selected.region}</span>}</span></span><ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Button></DialogTrigger>
    <DialogContent className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-lg p-0 sm:max-w-lg">
      <DialogHeader className="border-b px-5 pb-4 pt-5 text-left"><DialogTitle className="pr-8 text-xl">अपना शिक्षा बोर्ड चुनें</DialogTitle><DialogDescription>भारत के बोर्ड · कक्षा 10 और 12</DialogDescription></DialogHeader>
      <div className="space-y-3 px-4 py-4"><div className="relative"><Search aria-hidden className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" /><Input aria-label="बोर्ड या राज्य खोजें" placeholder="बोर्ड या राज्य खोजें…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 pl-10 text-base" /></div><Tabs value={group} onValueChange={setGroup}><TabsList className="grid h-11 w-full grid-cols-3"><TabsTrigger value="all">सभी</TabsTrigger><TabsTrigger value="national">राष्ट्रीय</TabsTrigger><TabsTrigger value="state">राज्य बोर्ड</TabsTrigger></TabsList></Tabs></div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4" aria-label="शिक्षा बोर्ड विकल्प">
        {boards.error ? <div className="py-6 text-center"><p className="text-sm text-destructive">बोर्ड लोड नहीं हुए</p><Button variant="outline" className="mt-3" onClick={() => boards.refetch()}>फिर कोशिश करें</Button></div> : <>
          {all && !search && group === "all" && <Button type="button" variant="outline" className="mb-2 h-12 w-full justify-between" aria-pressed={!value} onClick={() => choose("")}>सभी बोर्ड{!value && <Check className="h-4 w-4" />}</Button>}
          <div className="space-y-2">{rows.map((b, i) => <Button key={b.code} type="button" variant="outline" aria-label={`${b.code} · ${b.name_hi}`} aria-pressed={value === b.code} onClick={() => choose(b.code)} className={`h-auto min-h-16 w-full justify-start gap-3 whitespace-normal px-3 py-3 text-left ${value === b.code ? "border-primary bg-primary-soft" : "bg-card"}`}>
            <span className="nav-chip h-10 w-10 shrink-0" data-c={NATIONAL_BOARDS.has(b.code) ? 0 : i % 6}>{NATIONAL_BOARDS.has(b.code) ? <Globe2 className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}</span>
            <span className="min-w-0 flex-1"><span className="block font-bold">{b.name_hi}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{b.code} · {b.region}</span></span>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${value === b.code ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>{value === b.code && <Check className="h-3.5 w-3.5" />}</span>
          </Button>)}</div>
          {!rows.length && <p className="py-8 text-center text-sm text-muted-foreground">कोई बोर्ड नहीं मिला — दूसरा नाम या राज्य खोजें।</p>}
        </>}
      </div>
      <p className="border-t bg-muted px-4 py-3 text-xs text-muted-foreground">{rows.length} बोर्ड विकल्प · सामग्री बोर्ड और कक्षा अनुसार उपलब्ध होगी।</p>
    </DialogContent>
  </Dialog>;
}