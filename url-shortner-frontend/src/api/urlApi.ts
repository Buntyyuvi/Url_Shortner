
import api from "./axios";
import type { CreateUrlRequest, CreateUrlResponse, GetAllUrlResponse, UpdateUrlRequest, UpdateUrlResponse, DeleteUrlResponse, GetUrlStatsResponse } from "../types/url"



export const createShortUrl = async (data: CreateUrlRequest): Promise<CreateUrlResponse> => {

    const response = await api.post("/api/url/short", data);
    return response.data;
};


export const getAllUrl = async (): Promise<GetAllUrlResponse> => {

    const response = await api.get("/api/url/allUrl")
    return response.data
}

export const updateShortUrl = async (shortCode: string, data: UpdateUrlRequest): Promise<UpdateUrlResponse> => {

    const response = await api.put(`/api/url/${shortCode}`, data);
    return response.data;
}

export const deleteShortUrl = async (shortCode: string): Promise<DeleteUrlResponse> => {

    const response = await api.delete(`/api/url/${shortCode}`);
    return response.data;
}

export const getUrlStats = async (shortCode: string): Promise<GetUrlStatsResponse> => {

    const response = await api.get(`/api/url/stats/${shortCode}`);
    return response.data;
}