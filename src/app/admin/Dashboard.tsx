"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import "./admin.css";

type Shipment = { trackingCode:string; senderName:string; receiverName:string; receiverContact:string; productDescription:string; weight:string; originAddress:string; destinationAddress:string; status:string; createdAt:string; checkpoints:{id:string;location:string;status:string;note:string;timestamp:string}[] };

const empty = { senderName:"", receiverName:"", receiverContact:"", productDescription:"", weight:"", originAddress:"", destinationAddress:"" };

export default function Dashboard() {
  const [shipments,setShipments]=useState<Shipment[]>([]);
  const [form,setForm]=useState(empty);
  const [creating,setCreating]=useState(false);
  const [selected,setSelected]=useState<Shipment|null>(null);
  const [update,setUpdate]=useState({ location:"", status:"In Transit", note:"", timestamp:"" });
  const [error,setError]=useState("");

  async function load(){
    const r=await fetch("/api/shipments",{cache:"no-store"});
    if (r.status === 401) { window.location.assign("/admin/login"); return; }
    if(r.ok)setShipments(await r.json());
    else setError("Unable to load shipments.");
  }
  useEffect(()=>{load(); const i=setInterval(load,5000); return()=>clearInterval(i)},[]);

  async function create(e:FormEvent){
    e.preventDefault(); setCreating(true); setError("");
    try {
      const r=await fetch("/api/shipments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      if (r.status === 401) { window.location.assign("/admin/login"); return; }
      if(!r.ok) { const result=await r.json(); throw new Error(result.error || "Unable to register shipment."); }
      setForm(empty); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to register shipment."); }
    finally { setCreating(false); }
  }

  async function addCheckpoint(e:FormEvent){
    e.preventDefault(); if(!selected)return; setError("");
    try {
      const r=await fetch(`/api/shipments/${selected.trackingCode}/checkpoints`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(update)});
      if (r.status === 401) { window.location.assign("/admin/login"); return; }
      if(!r.ok) { const result=await r.json(); throw new Error(result.error || "Unable to update checkpoint."); }
      setSelected(null);setUpdate({location:"",status:"In Transit",note:"",timestamp:""});await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to update checkpoint."); }
  }

  async function logout() {
    const response = await fetch("/api/admin/logout", { method: "POST" });
    if (response.ok) window.location.assign("/admin/login");
    else setError("Unable to log out. Please try again.");
  }

  const field=(key:keyof typeof empty,label:string,placeholder:string)=> <label>{label}<input required value={form[key]} placeholder={placeholder} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>;

  return <main className="admin-page"><nav className="nav"><Link className="brand" href="/"><span className="brand-mark">SX</span><span>Secure<span>Xpress</span></span></Link><div className="admin-nav-actions"><Link className="admin-link" href="/">Public Tracking</Link><button className="logout-button" onClick={logout}>Log out</button></div></nav>
    <div className="admin-layout"><aside><div className="sidebar-brand"><span className="brand-mark">SX</span><strong>SecureXpress</strong></div><div className="side-active">▦ <span>Shipments</span></div><p className="side-count">{shipments.length} registered</p></aside>
    <section className="admin-main"><header className="admin-header"><div><p>OPERATIONS</p><h1>Shipment Dashboard</h1></div><span className="live-status"><span className="live-dot"/>Live</span></header>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="admin-grid"><form className="register-card" onSubmit={create}><div className="card-heading"><span>＋</span><div><h2>Register New Shipment</h2><p>Create a new tracking order</p></div></div>
        <div className="form-grid">{field("senderName","Sender Name","Full name")}{field("receiverName","Receiver Name","Full name")}{field("receiverContact","Receiver Email / Phone","Email or phone")}{field("productDescription","Product Description","Item description")}{field("weight","Weight","e.g. 2.5 kg")}{field("originAddress","Origin Address","City, State, Country")}{field("destinationAddress","Destination Address","City, State, Country")}</div>
        <button className="create-button" disabled={creating}>{creating?"Creating…":"Generate Tracking & Register"}</button>
      </form>

      <section className="shipments-card"><div className="table-heading"><div><h2>Registered Shipments</h2><p>{shipments.length} total shipments</p></div></div>
        <div className="shipment-table"><div className="table-row table-head"><span>Tracking Code</span><span>Receiver</span><span>Status</span><span>Created</span><span></span></div>
          {shipments.map(s=> <div className="table-row" key={s.trackingCode}><span><strong>{s.trackingCode}</strong><small>{s.originAddress} → {s.destinationAddress}</small></span><span>{s.receiverName}<small>{s.receiverContact}</small></span><span><b className="status-badge">{s.status}</b></span><span>{new Date(s.createdAt).toLocaleDateString()}</span><button onClick={()=>{setSelected(s);setUpdate(u=>({...u,location:s.checkpoints[0]?.location||s.originAddress}))}}>Update</button></div>)}
          {!shipments.length&&<p className="empty">No shipments registered yet.</p>}
        </div>
      </section></div>
    </section></div>

    {selected&&<div className="modal-backdrop" onMouseDown={()=>setSelected(null)}><form className="modal" onSubmit={addCheckpoint} onMouseDown={e=>e.stopPropagation()}><div className="modal-heading"><div><p>CHECKPOINT UPDATE</p><h2>{selected.trackingCode}</h2></div><button type="button" onClick={()=>setSelected(null)}>×</button></div><label>Current City / Location<input required value={update.location} onChange={e=>setUpdate({...update,location:e.target.value})}/></label><label>Status<select value={update.status} onChange={e=>setUpdate({...update,status:e.target.value})}><option>Order Created</option><option>In Transit</option><option>At Sorting Facility</option><option>Out for Delivery</option><option>Delivered</option></select></label><label>Timestamp<input type="datetime-local" value={update.timestamp} onChange={e=>setUpdate({...update,timestamp:e.target.value})}/></label><label>Note<textarea value={update.note} onChange={e=>setUpdate({...update,note:e.target.value})} placeholder="Add an update note…"/></label><button className="create-button">Add Checkpoint</button></form></div>}
  </main>
}
