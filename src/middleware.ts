import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
const JWT_SECRET_KEY = "!122122";

export const authProtect = async (req: Request, res: Response, next: NextFunction) => {
    
    try {
        
       const authToken = req.headers["authorization"];
       const decoded = jwt.verify(authToken as string, JWT_SECRET_KEY);
       if(!decoded) return res.status(401).json({
            success: false,
            message: "failed to verify jwt token"
       })

    //    @ts-ignore
      req.user = decoded.userId;
      next();

    } catch (error) {
        res.status(500).json({
            success: false,
            message: `server error something went wrong: ${error}`
        })

        }   
    } 