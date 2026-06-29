import { useQuery } from "@tanstack/react-query";
import { getUrlStats } from "../api/urlApi";

export const useGetUrlStats = (shortCode: string) => {
    return useQuery({
        queryKey: ["urlStats", shortCode],
        queryFn: () => getUrlStats(shortCode),
        enabled: !!shortCode,
    });
};
