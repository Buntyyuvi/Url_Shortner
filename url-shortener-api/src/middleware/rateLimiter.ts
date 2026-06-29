import type { Request, Response, NextFunction } from "express";
import { RATE_LIMIT_WINDOW , MAX_REQUESTS } from "../utils/constants.ts";


interface RequestInfo {
    count: number,
    startTime: number

}

const requests = new Map<string, RequestInfo>();

export const reateLimiter = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const ip = req.ip || req.socket.remoteAddress || "unknown-ip";

    const now = Date.now();

    const requestInfo = requests.get(ip);

    if (!requestInfo) {
        requests.set(ip, {
            count: 1,
            startTime: now
        });
        
        return next();
    }

    const elapsedTime = now - requestInfo.startTime;

    if(elapsedTime > RATE_LIMIT_WINDOW){
        requests.set(ip,{
            count:1,
            startTime: now
        });

        return next();
    }

    if(requestInfo.count > MAX_REQUESTS){
        return res.status(429).json({
            success: false,
            message:"Too Many Requests. Please Try again later"
        })
    }
    
    requestInfo.count++;

    next();


}