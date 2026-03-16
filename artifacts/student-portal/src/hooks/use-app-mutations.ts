import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateStudentProfile, 
  useUploadDocument, 
  useDeleteDocument,
  getGetStudentProfileQueryKey,
  getListDocumentsQueryKey,
  getGetApplicationStatusQueryKey
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export function useCreateProfileMutation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useCreateStudentProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetStudentProfileQueryKey() });
        toast({
          title: "Profile Created",
          description: "Your student profile has been set up successfully.",
        });
      },
      onError: (error: any) => {
        toast({
          title: "Error",
          description: error?.message || "Failed to create profile. Please try again.",
          variant: "destructive",
        });
      }
    }
  });
}

export function useUploadDocumentMutation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useUploadDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApplicationStatusQueryKey() });
        toast({
          title: "Document Uploaded",
          description: "Your document is now pending verification.",
        });
      },
      onError: (error: any) => {
        toast({
          title: "Upload Failed",
          description: error?.message || "Could not upload the document. Please ensure it's a valid format.",
          variant: "destructive",
        });
      }
    }
  });
}

export function useDeleteDocumentMutation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useDeleteDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApplicationStatusQueryKey() });
        toast({
          title: "Document Deleted",
          description: "The document has been removed from your application.",
        });
      },
      onError: (error: any) => {
        toast({
          title: "Deletion Failed",
          description: error?.message || "Could not delete the document.",
          variant: "destructive",
        });
      }
    }
  });
}
