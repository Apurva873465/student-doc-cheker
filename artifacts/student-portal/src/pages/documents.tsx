import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { format } from "date-fns";
import { 
  useListDocuments,
  DocumentDocumentType,
  type Document
} from "@workspace/api-client-react";
import { 
  UploadCloud, 
  FileText, 
  Trash2, 
  AlertCircle,
  CheckCircle2,
  FileSearch,
  Search,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useUploadDocumentMutation, useDeleteDocumentMutation } from "@/hooks/use-app-mutations";
import { cn, formatBytes } from "@/lib/utils";

const DOCUMENT_TYPES = [
  { value: "passport", label: "Passport / ID" },
  { value: "transcript", label: "Academic Transcript" },
  { value: "english_test", label: "English Proficiency (IELTS/TOEFL)" },
  { value: "sop", label: "Statement of Purpose" },
  { value: "resume", label: "CV / Resume" },
  { value: "recommendation_letter", label: "Recommendation Letter" },
];

export function Documents() {
  const { data: listResponse, isLoading } = useListDocuments();
  const documents = listResponse?.documents || [];
  
  const uploadMutation = useUploadDocumentMutation();
  const deleteMutation = useDeleteDocumentMutation();

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  
  const [docToDelete, setDocToDelete] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFileToUpload(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    maxFiles: 1,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    }
  });

  const handleUpload = () => {
    if (!fileToUpload || !selectedType) return;
    
    uploadMutation.mutate({
      data: {
        file: fileToUpload,
        documentType: selectedType as DocumentDocumentType
      }
    }, {
      onSuccess: () => {
        setIsUploadOpen(false);
        setFileToUpload(null);
        setSelectedType("");
      }
    });
  };

  const handleDelete = () => {
    if (!docToDelete) return;
    deleteMutation.mutate({ documentId: docToDelete }, {
      onSuccess: () => setDocToDelete(null)
    });
  };

  const filteredDocs = documents.filter(doc => 
    doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.documentType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Document Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">Upload, view, and manage your verification documents.</p>
        </div>
        <Button 
          onClick={() => setIsUploadOpen(true)}
          className="rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all bg-primary"
        >
          <UploadCloud className="mr-2 h-4 w-4" />
          Upload New Document
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-border p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search documents..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-slate-50/50 border-slate-200 rounded-xl h-10"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 animate-pulse rounded-2xl" />)}
        </div>
      ) : filteredDocs.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center border-dashed bg-slate-50/50">
          <div className="bg-primary/5 p-4 rounded-full mb-4">
            <FileSearch className="h-10 w-10 text-primary/40" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No documents found</h3>
          <p className="text-muted-foreground max-w-sm mt-2 mb-6">
            {searchQuery ? "Try adjusting your search terms." : "You haven't uploaded any documents yet. Start building your profile."}
          </p>
          {!searchQuery && (
            <Button onClick={() => setIsUploadOpen(true)} variant="outline" className="rounded-xl bg-white">
              Upload First Document
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-3">
          <AnimatePresence>
            {filteredDocs.map((doc: Document, index) => (
              <motion.div
                key={doc.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover-academic-shadow border-slate-200 group bg-white rounded-2xl">
                  <div className="bg-primary/5 p-3 rounded-xl hidden sm:block text-primary">
                    <FileText className="h-6 w-6" />
                  </div>
                  
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-base truncate text-foreground pr-2">
                        {doc.fileName}
                      </h3>
                      <StatusBadge status={doc.verificationStatus} className="flex-shrink-0" />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="font-normal rounded-md bg-slate-100 text-slate-600">
                        {DOCUMENT_TYPES.find(t => t.value === doc.documentType)?.label || doc.documentType}
                      </Badge>
                      <span>•</span>
                      <span>Uploaded {format(new Date(doc.uploadedAt), "MMM d, yyyy")}</span>
                    </div>
                    
                    {doc.verificationNotes && (
                      <div className="mt-3 text-sm bg-orange-50 border border-orange-100 text-orange-800 p-2.5 rounded-lg flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <p>{doc.verificationNotes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-0 border-slate-100">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive w-full sm:w-auto rounded-lg"
                      onClick={() => setDocToDelete(doc.id)}
                    >
                      <Trash2 className="h-4 w-4 sm:mr-2" />
                      <span className="sm:hidden">Delete</span>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
          <div className="px-6 py-4 border-b border-border bg-slate-50 flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-serif">Upload Document</DialogTitle>
              <DialogDescription className="mt-1">Ensure your document is clear and readable.</DialogDescription>
            </div>
            <button onClick={() => setIsUploadOpen(false)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">Document Type</label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-full h-12 rounded-xl bg-white border-slate-200">
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200 shadow-xl">
                  {DOCUMENT_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value} className="py-2.5 rounded-lg cursor-pointer">
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">File</label>
              
              {!fileToUpload ? (
                <div 
                  {...getRootProps()} 
                  className={cn(
                    "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors duration-200",
                    isDragActive ? "border-primary bg-primary/5" : "border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400"
                  )}
                >
                  <input {...getInputProps()} />
                  <div className="bg-white p-3 rounded-full shadow-sm border border-slate-200 inline-block mb-4">
                    <UploadCloud className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">
                    Drag & drop your file here
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Supports PDF, JPG, PNG up to 10MB
                  </p>
                  <Button variant="outline" size="sm" className="mt-4 rounded-full bg-white relative z-10 pointer-events-none">
                    Browse Files
                  </Button>
                </div>
              ) : (
                <div className="border border-emerald-200 bg-emerald-50/50 rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
                  <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-emerald-900 truncate">{fileToUpload.name}</p>
                    <p className="text-xs text-emerald-600 mt-0.5">{formatBytes(fileToUpload.size)}</p>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFileToUpload(null); }}
                    className="p-2 text-emerald-600 hover:bg-emerald-200 rounded-full transition-colors absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-border flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsUploadOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={!fileToUpload || !selectedType || uploadMutation.isPending}
              className="rounded-xl bg-primary text-primary-foreground shadow-md"
            >
              {uploadMutation.isPending ? "Uploading..." : "Confirm Upload"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!docToDelete} onOpenChange={(open) => !open && setDocToDelete(null)}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Delete Document
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently remove this document? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDocToDelete(null)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="rounded-xl"
            >
              {deleteMutation.isPending ? "Deleting..." : "Yes, delete it"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
