import { useMutation }
from "@tanstack/react-query";

import { createShortUrl }
from "../api/urlApi";

export const useCreateUrl =
    () => {

        return useMutation({
            mutationFn:
                createShortUrl,
        });
    };