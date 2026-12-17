import type {Request, Response, NextFunction } from "express";
import  jwt  from "jsonwebtoken";
import { jwt_PASSWORD } from "./secret.js";

export const userMiddleware = (req: Request, res : Response, next : NextFunction) => {

    const headers = req.headers["authorization"];
    if (!headers) {
        return res.status(401).json({
            message: "Authorization header missing"
        });
    }

    const token = headers.split(" ")[1];

    if (!token) {
        return res.status(401).json({
        message: "Token missing"
        });
    }
    const decoded = jwt.verify(token, jwt_PASSWORD);
    if (typeof decoded === "string") {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
    
    req.userId = decoded.id as string;
    next();

}