import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Camera, FileUp, Loader2, CheckCircle2, FileText, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { checkMobileUpload, mobileFileMime, SAV_DOCUMENT_UPLOAD_TYPES } from '@/lib/mobileDocs';

type Item = { name: string; preview?: string; status: 'sending' | 'ok' | 'error'; error?: string };

const toDataUrl = (f: File) => new Promise<string>((res, rej) => {
  const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(f);
});

export default function MobileSAVDocuments() {
  const { token } = useParams();
  const [params] = useSearchParams();
  const documents = params.get('mode') === 'documents';
  const sendingRef = useRef(false);
  const itemsRef = useRef<Item[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'invalid'>('loading');
  const [items, setItems] = useState<Item[]>([]);
  const camRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.rpc('mobile_sav_open' as any, { p_token: token });
      setState((data as any)?.ok ? 'ok' : 'invalid');
    })();
  }, [token]);

  const send = async (files: FileList | null) => {
    if (!files || sendingRef.current) return;
    sendingRef.current = true;
    try {
    for (const f of Array.from(files)) {
      const mime = documents ? mobileFileMime(f.type, f.name) : f.type;
      const check = checkMobileUpload(mime, f.size, documents);
      const preview = f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined;
      if (check.ok === false) { itemsRef.current = [...itemsRef.current, { name: f.name, preview, status: 'error', error: check.error }]; setItems(itemsRef.current); continue; }
      const pos = itemsRef.current.length;
      itemsRef.current = [...itemsRef.current, { name: f.name, preview, status: 'sending' }];
      setItems(itemsRef.current);
      const { data, error } = await supabase.functions.invoke('mobile-sav-upload', { body: { file: await toDataUrl(new File([f], f.name, { type: mime })), token, append: true, name: f.name } });
      let serverError = data?.error;
      if (error && 'context' in error && error.context instanceof Response) {
        try { serverError = (await error.context.json()).error; } catch { /* message générique */ }
      }
      const ok = !error && !serverError && data?.path;
      itemsRef.current = itemsRef.current.map((it, i) => i === pos ? { ...it, status: ok ? 'ok' : 'error', error: ok ? undefined : (serverError || 'Envoi impossible') } : it);
      setItems(itemsRef.current);
    }
    } catch { itemsRef.current = itemsRef.current.map((it) => it.status === 'sending' ? { ...it, status: 'error', error: 'Envoi impossible. Réessayez.' } : it); setItems(itemsRef.current); }
    finally { sendingRef.current = false; }
  };

  if (state === 'loading') return <div className="min-h-screen grid place-items-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (state === 'invalid') return <div className="min-h-screen grid place-items-center p-6 text-center">Lien expiré ou déjà utilisé. Générez un nouveau QR code sur l'ordinateur.</div>;

  const sent = items.filter((i) => i.status === 'ok').length;
  return (
    <div className="min-h-screen bg-background p-4 space-y-4 max-w-md mx-auto">
      <h1 className="text-xl font-bold">Ajouter des documents</h1>
      <p className="text-sm text-muted-foreground">Chaque fichier est envoyé tout de suite au SAV ouvert sur l'ordinateur.</p>
      <input ref={camRef} type="file" accept={documents ? 'image/*,video/*' : 'image/*'} capture="environment" className="hidden" onChange={(e) => { send(e.target.files); e.target.value = ''; }} />
      <input ref={fileRef} type="file" accept={documents ? Object.keys(SAV_DOCUMENT_UPLOAD_TYPES).join(',') : "image/jpeg,image/png,image/webp,application/pdf"} multiple className="hidden" onChange={(e) => { send(e.target.files); e.target.value = ''; }} />
      <Button className="w-full h-16 text-lg gap-2" onClick={() => camRef.current?.click()}><Camera className="h-6 w-6" /> {documents ? 'Prendre une photo ou une vidéo' : 'Prendre une photo'}</Button>
      <Button variant="outline" className="w-full h-16 text-lg gap-2" onClick={() => fileRef.current?.click()}><FileUp className="h-6 w-6" /> {documents ? 'Choisir un fichier' : 'Choisir un fichier (photo ou PDF)'}</Button>
      {documents && <p className="text-xs text-muted-foreground">Photos JPG, PNG, WebP : 5 Mo · Vidéos MP4, MOV, WebM : 50 Mo · PDF, DOC, DOCX, TXT : 10 Mo. 30 fichiers maximum.</p>}
      {items.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {items.map((it, i) => (
            <div key={i} className="relative aspect-square rounded-md border overflow-hidden grid place-items-center bg-muted">
              {it.preview ? <img src={it.preview} alt="" className="h-full w-full object-cover" /> : (/\.(mp4|mov|webm)$/i.test(it.name) ? <Video className="h-8 w-8 text-muted-foreground" /> : <FileText className="h-8 w-8 text-muted-foreground" />)}
              <div className="absolute bottom-0 inset-x-0 bg-background/80 text-[10px] p-1 flex items-center gap-1">
                {it.status === 'sending' && <Loader2 className="h-3 w-3 animate-spin" />}
                {it.status === 'ok' && <CheckCircle2 className="h-3 w-3 text-primary" />}
                <span className={it.status === 'error' ? 'text-destructive' : ''}>{it.status === 'error' ? it.error : it.status === 'ok' ? 'Envoyé' : 'Envoi…'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
      {sent > 0 && <p className="text-center text-sm font-medium text-primary">{sent} fichier{sent > 1 ? 's' : ''} envoyé{sent > 1 ? 's' : ''} à l'ordinateur. Vous pouvez en ajouter d'autres ou fermer cette page.</p>}
    </div>
  );
}
