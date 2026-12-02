"use client";
import { useState } from "react"

export default function Like(){
    const [likes, setLikes] = useState(0);
    return(
        <>
        <button className="rounded bg-blue-700 px-4 py-5 text-white" onClick={()=>setLikes(likes+1)}>Like post</button>
        <p>
            Total Likes {likes}
        </p>
        
        </>
    )
}