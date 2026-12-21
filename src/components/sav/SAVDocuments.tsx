import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Image, Download, Eye, Upload, Trash2, FileIcon, Paperclip, Printer, Video } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PhoneUploadButton } from './PhoneUploadButton';
import { mobileFileMime } from '@/lib/mobileDocs';
import { diagPublicUrl } from '@/lib/diagnostics';

interface Attachment {
  [key: string]: any;
  id: string;
  name: string;
  url: string;
  size?: number;
  type: string;
  uploaded_at: string;
}

interface SAVDocumentsProps {
  savCaseId: string;
  attachments: Attachment[];
  onAttachmentsUpdate: (attachments: Attachment[]) => void;
}

export function SAVDocuments({ savCaseId, attachments, onAttachmentsUpdate }: SAVDocumentsProps) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [diags, setDiags] = useState<any[]>([]);
  useEffect(() => {
    if (!savCaseId) return;
    (supabase as any).from('device_diagnostics').select('id, public_token, brand, model, grade, fail_count, created_at').eq('sav_case_id', savCaseId).order('created_at', { ascending: false })
      .then(({ data }: any) => setDiags(data ?? []));
  }, [savCaseId]);

  const mobileQueue = useRef(Promise.resolve());
  const handledMobilePaths = useRef(new Set<string>());
  useEffect(() => { handledMobilePaths.current.clear(); }, [savCaseId]);
  const handlePhoneFiles = (paths: string[]) => {
    mobileQueue.current = mobileQueue.current.catch(() => {}).then(async () => {
      const incoming = [...new Set(paths)].filter((path) => !handledMobilePaths.current.has(path));
      if (!incoming.length) return;
      try {
        for (let attempt = 0; attempt < 5; attempt++) {
          const { data: row, error: readError } = await supabase.from('sav_cases').select('attachments, shop_id').eq('id', savCaseId).single();
          if (readError) throw readError;
          const current = Array.isArray(row.attachments) ? row.attachments : [];
          const existing = new Set(current.map((att: any) => typeof att === 'string' ? att : att.url));
          const added = incoming.filter((path) => path.startsWith(`${row.shop_id}/${savCaseId}/`) && !existing.has(path)).map((path) => ({
            id: path, url: path, name: path.split('/').pop()!, type: mobileFileMime('', path), uploaded_at: new Date().toISOString(),
          }));
          const updated = [...current, ...added];
          if (added.length) {
            let update = supabase.from('sav_cases').update({ attachments: updated as any }).eq('id', savCaseId);
            update = row.attachments === null ? update.is('attachments', null) : update.eq('attachments', JSON.stringify(row.attachments));
            const { data, error } = await update.select('id');
            if (error) throw error;
            if (!data?.length) continue;
          }
          incoming.forEach((path) => handledMobilePaths.current.add(path));
          onAttachmentsUpdate(updated as any);
          return;
        }
        throw new Error('Le dossier est occupé. Réouvrez le QR pour réessayer.');
      } catch (error: any) {
        toast({ title: 'Fichiers non rattachés au SAV', description: error.message, variant: 'destructive' });
      }
    });
  };

  // Normaliser les attachments pour gérer l'ancien format (string) et le nouveau (objet)
  const normalizedAttachments: Attachment[] = attachments
    .map((att, index) => {
      // Si c'est déjà un objet avec toutes les propriétés, le retourner tel quel
      if (typeof att === 'object' && att.id && att.name && att.url) {
        return att;
      }
      
      // Si c'est une string (ancien format), créer un objet
      const url = typeof att === 'string' ? att : att.url || '';
      
      // Ignorer les URLs vides ou invalides
      if (!url || url.trim() === '') {
        return null;
      }
      
      const fileName = url.split('/').pop() || `document-${index + 1}`;
      const fileExt = fileName.split('.').pop()?.toLowerCase() || '';
      
      // Déterminer le type MIME basé sur l'extension
      let mimeType = mobileFileMime('', fileName) || 'application/octet-stream';
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileExt)) {
        mimeType = `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`;
      } else if (fileExt === 'pdf') {
        mimeType = 'application/pdf';
      } else if (['doc', 'docx'].includes(fileExt)) {
        mimeType = 'application/msword';
      }
      
      return {
        id: url, // Utiliser l'URL comme ID pour les anciens fichiers
        name: fileName,
        url: url,
        size: undefined,
        type: mimeType,
        uploaded_at: new Date().toISOString()
      };
    })
    .filter((att): att is Attachment => att !== null); // Filtrer les attachments invalides

  const getFileIcon = (type: string | undefined | null, name?: string) => {
    if (!type && name) {
      const ext = name.split('.').pop()?.toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) {
        return <Image className="h-4 w-4 text-blue-500" />;
      }
      if (['pdf'].includes(ext || '')) {
        return <FileText className="h-4 w-4 text-red-500" />;
      }
      if (['doc', 'docx'].includes(ext || '')) {
        return <FileText className="h-4 w-4 text-blue-600" />;
      }
    }
    
    if (!type) {
      return <FileIcon className="h-4 w-4 text-muted-foreground" />;
    }
    if (type.startsWith('video/')) return <Video className="h-4 w-4 text-primary" />;
    if (type.startsWith('image/')) {
      return <Image className="h-4 w-4 text-green-500" />;
    }
    if (type === 'application/pdf') {
      return <FileText className="h-4 w-4 text-red-500" />;
    }
    if (type.includes('word') || type.includes('document')) {
      return <FileText className="h-4 w-4 text-blue-600" />;
    }
    return <FileText className="h-4 w-4 text-muted-foreground" />;
  };

  // Générer les miniatures pour les images
  useEffect(() => {
    const generateThumbnails = async () => {
      const newThumbnails: Record<string, string> = {};
      
      for (const attachment of normalizedAttachments) {
        // Vérifier que l'URL est valide et que c'est une image
        if (attachment.url && attachment.url.trim() !== '' && attachment.type?.startsWith('image/')) {
          try {
            const { data, error } = await supabase.storage
              .from('sav-attachments')
              .createSignedUrl(attachment.url, 3600);
            
            if (error) {
              console.error('Erreur génération miniature pour', attachment.url, ':', error);
              continue;
            }
            
            if (data?.signedUrl) {
              newThumbnails[attachment.url] = data.signedUrl;
            }
          } catch (error) {
            console.error('Erreur génération miniature:', error);
          }
        }
      }
      
      setThumbnails(newThumbnails);
    };

    if (normalizedAttachments.length > 0) {
      generateThumbnails();
    }
  }, [attachments]);

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Taille inconnue';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    setUploading(true);
    try {
      // Récupérer le shop_id de l'utilisateur connecté
      const { data: profile } = await supabase
        .from('profiles')
        .select('shop_id')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .single();

      if (!profile?.shop_id) {
        throw new Error('Shop ID non trouvé');
      }

      const uploadPromises = Array.from(selectedFiles).map(async (file, index) => {
        const fileExt = file.name.split('.').pop();
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(7);
        const fileName = `${timestamp}_${randomId}_${index}.${fileExt}`;
        // Inclure le shop_id dans le chemin pour respecter les RLS policies
        const filePath = `${profile.shop_id}/${savCaseId}/${fileName}`;
        const uniqueId = `${timestamp}_${randomId}_${index}`;

        const { error: uploadError } = await supabase.storage
          .from('sav-attachments')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        return {
          id: uniqueId,
          name: file.name,
          url: filePath,
          size: file.size,
          type: file.type,
          uploaded_at: new Date().toISOString()
        };
      });

      const newAttachments = await Promise.all(uploadPromises);
      const updatedAttachments = [...attachments, ...newAttachments];

      // Mettre à jour la base de données
      const { error } = await supabase
        .from('sav_cases')
        .update({ attachments: updatedAttachments as any })
        .eq('id', savCaseId);

      if (error) throw error;

      onAttachmentsUpdate(updatedAttachments);
      toast({
        title: "Succès",
        description: `${newAttachments.length} fichier(s) uploadé(s)`,
      });

      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'uploader le(s) fichier(s)",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (attachment: Attachment) => {
    try {
      console.log('Téléchargement de:', attachment);
      
      // Vérifier que l'URL est valide
      if (!attachment.url || attachment.url.trim() === '') {
        throw new Error('URL de fichier invalide');
      }
      
      const { data, error } = await supabase.storage
        .from('sav-attachments')
        .download(attachment.url);

      if (error) {
        console.error('Erreur Supabase download:', error);
        throw error;
      }

      if (!data) {
        throw new Error('Aucune donnée reçue');
      }

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = attachment.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 30_000);

      toast({
        title: "Succès",
        description: "Fichier téléchargé",
      });
    } catch (error: any) {
      console.error('Download error:', error);
      toast({
        title: "Erreur",
        description: `Impossible de télécharger le fichier: ${error.message || 'Erreur inconnue'}`,
        variant: "destructive",
      });
    }
  };

  const handlePreview = async (attachment: Attachment) => {
    const previewWindow = window.open('', '_blank');
    try {
      if (!previewWindow) throw new Error('Autorisez les fenêtres pour ouvrir le fichier.');
      console.log('Tentative de prévisualisation pour:', attachment);
      
      // Vérifier que l'URL est valide
      if (!attachment.url || attachment.url.trim() === '') {
        throw new Error('URL de fichier invalide');
      }
      
      const { data, error } = await supabase.storage
        .from('sav-attachments')
        .createSignedUrl(attachment.url, 3600); // 1 heure

      console.log('Résultat createSignedUrl:', { data, error });

      if (error) {
        console.error('Erreur Supabase:', error);
        throw error;
      }

      if (!data?.signedUrl) {
        throw new Error('URL signée non générée');
      }

      previewWindow.location.href = data.signedUrl;
      
      toast({
        title: "Succès",
        description: "Fichier ouvert dans un nouvel onglet",
      });
    } catch (error: any) {
      previewWindow?.close();
      console.error('Preview error:', error);
      toast({
        title: "Erreur",
        description: `Impossible de prévisualiser le fichier: ${error.message || 'Erreur inconnue'}`,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (attachment: Attachment) => {
    try {
      // Vérifier que l'URL est valide
      if (!attachment.url || attachment.url.trim() === '') {
        throw new Error('URL de fichier invalide');
      }
      
      // Supprimer du storage
      const { error: storageError } = await supabase.storage
        .from('sav-attachments')
        .remove([attachment.url]);

      if (storageError) throw storageError;

      // Mettre à jour la liste des attachments en utilisant l'ID unique ou l'URL
      const updatedAttachments = normalizedAttachments.filter(a => 
        (a.id !== attachment.id) && (a.url !== attachment.url)
      );

      // Mettre à jour la base de données
      const { error } = await supabase
        .from('sav_cases')
        .update({ attachments: updatedAttachments as any })
        .eq('id', savCaseId);

      if (error) throw error;

      onAttachmentsUpdate(updatedAttachments);
      toast({
        title: "Succès",
        description: "Fichier supprimé",
      });
    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le fichier",
        variant: "destructive",
      });
    }
  };

  const handlePrintAttachments = async () => {
    if (normalizedAttachments.length === 0) return;
    try {
      const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

      const resolved = await Promise.all(
        normalizedAttachments.map(async (att) => {
          try {
            const { data } = await supabase.storage.from('sav-attachments').createSignedUrl(att.url, 3600 * 24);
            return { ...att, signedUrl: data?.signedUrl || '' };
          } catch {
            return { ...att, signedUrl: '' };
          }
        })
      );

      const itemsHtml = resolved.map((att) => {
        const isImage = att.type?.startsWith('image/');
        if (isImage && att.signedUrl) {
          return `<div class="page"><div class="title">${escapeHtml(att.name)}</div><img src="${att.signedUrl}" alt="${escapeHtml(att.name)}" /></div>`;
        }
        return `<div class="page file"><div class="title">${escapeHtml(att.name)}</div><div class="ico">📎</div>${att.signedUrl ? `<a href="${att.signedUrl}">${escapeHtml(att.signedUrl)}</a>` : ''}</div>`;
      }).join('');

      const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /><title>Pièces jointes SAV</title>
        <style>
          @page { size: A4 portrait; margin: 1cm; }
          body { font-family: Arial, sans-serif; margin: 0; }
          .page { page-break-after: always; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; min-height: 27cm; padding: 10px; }
          .page:last-child { page-break-after: auto; }
          .title { font-size: 14px; font-weight: 700; margin-bottom: 12px; text-align: center; word-break: break-all; }
          .page img { max-width: 100%; max-height: 24cm; object-fit: contain; }
          .file .ico { font-size: 64px; margin: 24px 0; }
          .file a { font-size: 11px; color: #2563eb; word-break: break-all; text-align: center; }
          @media print { body { -webkit-print-color-adjust: exact; } }
        </style></head><body>${itemsHtml}</body></html>`;

      const win = window.open('', '_blank');
      if (!win) {
        toast({ title: 'Popup bloquée', description: 'Autorisez les popups pour imprimer.', variant: 'destructive' });
        return;
      }
      win.document.write(html);
      win.document.close();
      // Attendre que toutes les images soient chargées
      const images = win.document.images;
      const waitImages = Array.from(images).map((img) => img.complete ? Promise.resolve() : new Promise((res) => { img.onload = img.onerror = () => res(null); }));
      await Promise.all(waitImages);
      setTimeout(() => { win.print(); win.close(); }, 300);
    } catch (error: any) {
      console.error('Print attachments error:', error);
      toast({ title: 'Erreur', description: "Impossible d'imprimer les pièces jointes", variant: 'destructive' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="flex items-center gap-2">
            <FileIcon className="h-5 w-5" />
            Documents et Photos
            {normalizedAttachments.length > 0 && (
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                <Paperclip className="h-3 w-3 mr-1" />
                {normalizedAttachments.length} fichier{normalizedAttachments.length > 1 ? 's' : ''}
              </Badge>
            )}
          </CardTitle>
          {normalizedAttachments.length > 0 && (
            <Button variant="outline" size="sm" onClick={handlePrintAttachments}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimer les pièces jointes
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Zone d'upload */}
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
          <div className="flex justify-center pb-3 mb-3 border-b border-dashed">
            <PhoneUploadButton savCaseId={savCaseId} onFiles={handlePhoneFiles} />
          </div>
          <div className="flex flex-col items-center justify-center space-y-2">
            <Upload className="h-6 w-6 text-muted-foreground" />
            <div className="text-sm text-muted-foreground text-center">
              <Button
                type="button"
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-0 h-auto font-normal text-primary hover:text-primary/80"
              >
                {uploading ? 'Upload en cours...' : 'Cliquez pour sélectionner'}
              </Button>
              <div>des photos ou documents (max 5MB)</div>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx,.txt"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {diags.length > 0 && (
          <div className="mb-4 rounded-md border divide-y">
            {diags.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-2 p-2 text-sm">
                <FileText className="h-4 w-4 text-primary" />
                <span className="flex-1">Diagnostic DiagStation · {[d.brand, d.model].filter(Boolean).join(' ')} · note {d.grade ?? '–'} · {d.fail_count ?? 0} défaut(s) · {new Date(d.created_at).toLocaleDateString('fr-FR')}</span>
                <a className="text-xs text-primary underline" href={diagPublicUrl(d.public_token)} target="_blank" rel="noreferrer">Voir le rapport</a>
              </div>
            ))}
          </div>
        )}
        {/* Liste des documents */}
        {normalizedAttachments.length > 0 ? (
          <div className="space-y-2">
            {normalizedAttachments.map((attachment) => (
              <div
                key={attachment.id || attachment.url}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    {attachment.type?.startsWith('image/') && thumbnails[attachment.url] ? (
                      <div className="relative">
                        <img 
                          src={thumbnails[attachment.url]} 
                          alt={attachment.name}
                          className="w-12 h-12 object-cover rounded-lg border border-muted"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                        <div className="hidden w-12 h-12 bg-muted/50 rounded-lg border border-muted flex items-center justify-center">
                          <Image className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full p-1">
                          <Image className="h-3 w-3" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-muted/50 rounded-lg border border-muted flex items-center justify-center">
                        {getFileIcon(attachment.type, attachment.name)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium flex items-center gap-2 truncate">
                      <Paperclip className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="truncate">{attachment.name}</span>
                      {attachment.type?.startsWith('image/') && (
                        <Badge variant="outline" className="text-xs bg-green-50 border-green-200 text-green-700 flex-shrink-0">
                          Image
                        </Badge>
                      )}
                      {attachment.type === 'application/pdf' && (
                        <Badge variant="outline" className="text-xs bg-red-50 border-red-200 text-red-700 flex-shrink-0">
                          PDF
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatFileSize(attachment.size)} • {new Date(attachment.uploaded_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handlePreview(attachment)}
                    title="Prévisualiser"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownload(attachment)}
                    title="Télécharger"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(attachment)}
                    title="Supprimer"
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-6">
            Aucun document pour ce dossier SAV
          </div>
        )}
      </CardContent>
    </Card>
  );
}