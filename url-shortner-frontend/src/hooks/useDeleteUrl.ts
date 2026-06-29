import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteShortUrl } from "../api/urlApi";

export const useDeleteUrl = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (shortCode: string) => deleteShortUrl(shortCode),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["urls"] });
        },
    });
};
