import React, { useEffect, useState } from "react";
import {
collection,
getDocs,
query,
orderBy
} from "firebase/firestore";

import { db } from "../firebase";

function Notifications() {

const [notifications,setNotifications]=useState([]);

useEffect(()=>{

fetchNotifications();

},[]);

const fetchNotifications=async()=>{

const q=query(

collection(db,"notifications"),

orderBy("time","desc")

);

const snapshot=await getDocs(q);

setNotifications(

snapshot.docs.map(doc=>({

id:doc.id,

...doc.data()

}))

);

};

return(

<div style={{padding:"30px"}}>

<h1>Notifications</h1>

{notifications.length===0?

(

<p>No Notifications</p>

)

:

notifications.map((item)=>(

<div
key={item.id}
style={{
border:"1px solid #ddd",
padding:"15px",
marginBottom:"15px",
borderRadius:"10px"
}}
>

<h3>{item.title}</h3>

<p>{item.message}</p>

<p><b>Subject :</b> {item.subject}</p>

<p><b>Posted By :</b> {item.sender}</p>

</div>

))

}

</div>

);

}

export default Notifications;