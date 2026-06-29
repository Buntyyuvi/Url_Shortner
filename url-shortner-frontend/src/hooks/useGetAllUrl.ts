import { useQuery } from "@tanstack/react-query";
import { getAllUrl } from "@/api/urlApi";

export const useGetAllUrl = () =>{

    return useQuery({
        queryKey:["urls"],
        queryFn: getAllUrl,
    })
}


