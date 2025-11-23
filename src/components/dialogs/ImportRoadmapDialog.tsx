'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  importFromJSON,
  generateExampleJSON,
  validateImportJSON
} from '@/lib/roadmap-import-utils';
import { FileJson, AlertCircle, CheckCircle2, Copy } from 'lucide-react';
import { toast } from 'sonner';

interface ImportRoadmapDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (roadmap: any) => void;
  categories: Array<{ id: string; name: string }>;
  subCategories: Array<{ id: string; categoryId: string; name: string }>;
  currentUser: string;
}

export default function ImportRoadmapDialog({
  isOpen,
  onClose,
  onImport,
  categories,
  subCategories,
  currentUser
}: ImportRoadmapDialogProps) {
  const [jsonText, setJsonText] = useState('');
  const [jsonValidation, setJsonValidation] = useState<{ valid: boolean; error?: string; hitosCount?: number } | null>(null);

  const handleValidateJSON = () => {
    const result = validateImportJSON(jsonText);
    setJsonValidation(result);
    
    if (result.valid) {
      toast.success(`✅ JSON válido con ${result.hitosCount} hitos`);
    } else {
      toast.error(result.error || 'JSON inválido');
    }
  };

  const handleImportFromJSON = () => {
    try {
      const roadmap = importFromJSON(jsonText, currentUser);
      onImport(roadmap);
      handleClose();
      toast.success('🎉 Roadmap importado desde JSON');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al importar JSON');
    }
  };

  const handleCopyExample = () => {
    const example = generateExampleJSON();
    navigator.clipboard.writeText(example);
    toast.success('Ejemplo copiado al portapapeles');
  };

  const handleClose = () => {
    setJsonText('');
    setJsonValidation(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileJson className="w-5 h-5" />
            Importar Roadmap desde JSON
          </DialogTitle>
          <DialogDescription>
            Importa un roadmap completo con hitos estructurados en formato JSON
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-muted p-3 rounded-md text-sm">
            <p className="font-medium mb-2">Formato JSON esperado:</p>
            <code className="text-xs block mb-2">
              {`{ RoadMapTitle, RoadMapDescription, categoryId, MainvideoUrl, hitos: [...] }`}
            </code>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyExample}
              className="w-full"
            >
              <Copy className="w-3 h-3 mr-2" />
              Copiar Ejemplo Completo
            </Button>
          </div>

          <div>
            <Label htmlFor="jsonInput">JSON del Roadmap*</Label>
            <Textarea
              id="jsonInput"
              placeholder={generateExampleJSON()}
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setJsonValidation(null);
              }}
              rows={20}
              className="font-mono text-xs"
            />
          </div>

          {jsonValidation && (
            <div className={`flex items-start gap-2 p-3 rounded-md ${
              jsonValidation.valid 
                ? 'bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300' 
                : 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300'
            }`}>
              {jsonValidation.valid ? (
                <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              )}
              <div className="text-sm">
                {jsonValidation.valid 
                  ? `✅ JSON válido con ${jsonValidation.hitosCount} hitos`
                  : jsonValidation.error
                }
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button onClick={handleValidateJSON} variant="outline" className="flex-1">
              Validar JSON
            </Button>
            <Button 
              onClick={handleImportFromJSON} 
              className="flex-1"
              disabled={!jsonValidation?.valid}
            >
              <FileJson className="w-4 h-4 mr-2" />
              Importar Roadmap
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
