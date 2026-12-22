import { useEffect, useMemo, useRef, useState } from 'react';
import bwipjs from 'bwip-js/browser';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Smartphone, Camera, Loader2, CheckCircle2, FileText, Video } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useProfile } from '@/hooks/useProfile';
import { useToast } from '@/hooks/use-toast';
import { useRealtimeEvent } from '@/hooks/useRealtimeEvent';
import { getPublicAppOrigin } from '@/utils/trackingUtils';

type Session = { id: string; token: string; status: string; expires_at: string };

/** Bouton « Depuis mon téléphone » : QR code → photos/PDF ajoutés en direct aux documents du SAV. */
export function PhoneUploadButton({ onFiles, savCaseId }: { onFiles: (paths: string[]) => void; savCaseId?: string }) {
  const { profile } = useProfile();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [received, setReceived] = useState<string[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);
  const onFilesRef = useRef(onFiles);
  onFilesRef.current = onFiles;

  useEffect(() => {
    setSession(null); setReceived([]); setThumbs({});
  }, [savCaseId]);

  const receive = (row: any) => {
    if (row?.id !== session?.id) return;
    setSession((prev) => prev ? { ...prev, status: row.status } : prev);
    const paths = Array.isArray(row?.payload?.photos) ? row.payload.photos : [];
    setReceived(paths);
    if (paths.length) onFilesRef.current(paths);
  };
  useRealtimeEvent(['mobile_sav_sessions'], (event) => {
    if (event.table === '*') {
      void supabase.from('mobile_sav_sessions' as any).select('*').eq('id', session.id).single()
        .then(({ data }) => { if (data) receive(data); });
    } else if (event.eventType === 'UPDATE') receive(event.new);
  }, !!session?.id);

  // Miniatures des photos reçues
  useEffect(() => {
    const missing = received.filter((p) => !thumbs[p] && /\.(jpe?g|png|webp)$/i.test(p));
    if (!missing.length) return;
    supabase.storage.from(savCaseId ? 'sav-attachments' : 'part-attachments').createSignedUrls(missing, 900).then(({ data }) => {
      if (!data) return;
      setThumbs((t) => { const n = { ...t }; data.forEach((d) => { if (d.path && d.signedUrl) n[d.path] = d.signedUrl; }); return n; });
    });
  }, [received, thumbs, savCaseId]);

  const start = async () => {
    setOpen(true);
    if (creating) return;
    if (session && Date.parse(session.expires_at) > Date.now() && !['expired', 'submitted'].includes(session.status)) {
      const { data } = await supabase.from('mobile_sav_sessions' as any).select('*').eq('id', session.id).single();
      if (data) receive(data);
      return;
    }
    if (!profile?.shop_id) { toast({ title: 'Impossible de préparer le QR code', variant: 'destructive' }); setOpen(false); return; }
    setReceived([]); setThumbs({});
    setCreating(true);
    const { data, error } = await supabase.from('mobile_sav_sessions' as any)
      .insert({ shop_id: profile.shop_id, ...(savCaseId ? { payload: { document_sav_id: savCaseId } } : {}) } as any).select('id, token, status, expires_at').single();
    setCreating(false);
    if (error || !data) { toast({ title: 'Impossible de préparer le QR code', description: error?.message, variant: 'destructive' }); setOpen(false); return; }
    setSession(data as any);
  };

  const url = session ? `${getPublicAppOrigin()}/m/sav/documents/${session.token}${savCaseId ? '?mode=documents' : ''}` : '';
  const qrSvg = useMemo(() => {
    if (!url) return '';
    try { return bwipjs.toSVG({ bcid: 'qrcode', text: url, scale: 4, eclevel: 'M' } as any); } catch { return ''; }
  }, [url]);

  return (
    <>
      <button type="button" onClick={start} title={savCaseId ? 'Envoyer des photos, vidéos ou documents depuis le téléphone' : 'Envoyer des photos ou PDF depuis le téléphone'}
        className="relative isolate flex items-center gap-3 rounded-full bg-destructive px-4 py-2 text-destructive-foreground shadow-lg hover:opacity-90 motion-safe:animate-wiggle">
        <span className="absolute -inset-1 rounded-full bg-destructive/40 motion-safe:animate-ping -z-10" />
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-destructive-foreground/20">
          <Smartphone className="h-5 w-5" />
          <Camera className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-destructive p-0.5" />
        </span>
        <span className="text-sm font-semibold">{savCaseId ? 'Photos, vidéos ou documents depuis mon téléphone' : 'Photos / PDF depuis mon téléphone'}</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{savCaseId ? 'Ajouter des photos, vidéos ou documents' : 'Ajouter des photos ou PDF'}</DialogTitle>
            <DialogDescription>Scannez ce QR code avec votre téléphone.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3">
            {creating || !qrSvg ? <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              : <div className="rounded-lg border bg-card p-3 [&_svg]:h-56 [&_svg]:w-56" dangerouslySetInnerHTML={{ __html: qrSvg }} />}
            <div className="flex items-center gap-2 text-sm font-medium">
              {received.length > 0 ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
              {received.length > 0 ? `${received.length} fichier${received.length > 1 ? 's' : ''} reçu${received.length > 1 ? 's' : ''}`
                : session?.status === 'connected' ? 'Téléphone connecté…' : 'En attente du scan…'}
            </div>
            {received.length > 0 && (
              <div className="grid w-full grid-cols-4 gap-2">
                {received.map((p) => (
                  <div key={p} className="relative aspect-square overflow-hidden rounded-md border bg-muted grid place-items-center">
                    {!/\.(jpe?g|png|webp)$/i.test(p) ? <div className="flex flex-col items-center text-[10px] text-muted-foreground">{/\.(mp4|mov|webm)$/i.test(p) ? <Video className="h-6 w-6" /> : <FileText className="h-6 w-6 text-destructive" />}{p.split('.').pop()?.toUpperCase()}</div>
                      : thumbs[p] ? <img src={thumbs[p]} alt="" className="h-full w-full object-cover" />
                      : <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                    <CheckCircle2 className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-background text-primary" />
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground text-center">
              Valable 15 minutes, sans connexion sur le téléphone. Les fichiers s'ajoutent automatiquement au SAV.
            </p>
            <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Fermer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
