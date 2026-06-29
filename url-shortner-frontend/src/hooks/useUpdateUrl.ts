import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateShortUrl } from "../api/urlApi";
import type { UpdateUrlRequest } from "../types/url";

export const useUpdateUrl = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ shortCode, data }: { shortCode: string; data: UpdateUrlRequest }) =>
            updateShortUrl(shortCode, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["urls"] });
        },
    });
};
