import { useEffect, useMemo, useState } from "react";
import { Search, Wallet, IndianRupee, Users, Clock3, Plus, Settings2, Receipt, X, Printer } from "lucide-react";
import "./FeesManagement.css";

const STRUCTURE_KEY = "schoolzone_fee_structure";
const PAYMENTS_KEY = "schoolzone_fee_payments";
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const today = () => new Date().toISOString().slice(0, 10);
const currentMonth = () => new Date().toISOString().slice(0, 7);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; }
  catch { return fallback; }
};

export default function FeesManagement() {
  const [students] = useState(() => read("schoolzone_students", []));
  const [structures, setStructures] = useState(() => read(STRUCTURE_KEY, {}));
  const [payments, setPayments] = useState(() => read(PAYMENTS_KEY, []));
  const [month, setMonth] = useState(currentMonth());
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showStructure, setShowStructure] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selected, setSelected] = useState(null);
  const [feeForm, setFeeForm] = useState({ className: "", amount: "" });
  const [paymentForm, setPaymentForm] = useState({ amount: "", date: today(), method: "Cash", note: "" });
  const [message, setMessage] = useState("");

  useEffect(() => localStorage.setItem(STRUCTURE_KEY, JSON.stringify(structures)), [structures]);
  useEffect(() => localStorage.setItem(PAYMENTS_KEY, JSON.stringify(payments)), [payments]);

  const classes = [...new Set(students.map(s => s.className).filter(Boolean))].sort();
  const rows = useMemo(() => students.map(student => {
    const fee = Number(structures[student.className] || 0);
    const studentPayments = payments.filter(p => p.studentId === student.id && p.month === month);
    const paid = studentPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const due = Math.max(fee - paid, 0);
    const status = fee === 0 ? "Fee not set" : due === 0 ? "Paid" : paid > 0 ? "Partial" : "Pending";
    return { ...student, fee, paid, due, status, studentPayments };
  }), [students, structures, payments, month]);

  const filtered = rows.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = (s.name || "").toLowerCase().includes(q) || (s.id || "").toLowerCase().includes(q) || (s.fatherName || "").toLowerCase().includes(q);
    return matchSearch && (classFilter === "All" || s.className === classFilter) && (statusFilter === "All" || s.status === statusFilter);
  });
  const totalFee = rows.reduce((sum, s) => sum + s.fee, 0);
  const totalPaid = rows.reduce((sum, s) => sum + s.paid, 0);
  const totalDue = rows.reduce((sum, s) => sum + s.due, 0);

  const saveStructure = (e) => {
    e.preventDefault();
    if (!feeForm.className || Number(feeForm.amount) < 0) return;
    setStructures(prev => ({ ...prev, [feeForm.className]: Number(feeForm.amount) }));
    setShowStructure(false);
    setFeeForm({ className: "", amount: "" });
    setMessage("Class fee structure saved.");
  };

  const openPayment = (student) => {
    setSelected(student);
    setPaymentForm({ amount: String(student.due || ""), date: today(), method: "Cash", note: "" });
    setShowPayment(true);
  };
  const savePayment = (e) => {
    e.preventDefault();
    const amount = Number(paymentForm.amount);
    if (!selected || amount <= 0 || amount > selected.due) return;
    const payment = { id: `SZF${Date.now()}`, studentId: selected.id, studentName: selected.name, className: selected.className, month, amount, date: paymentForm.date, method: paymentForm.method, note: paymentForm.note };
    setPayments(prev => [...prev, payment]);
    setShowPayment(false);
    setMessage(`Payment of ${money(amount)} recorded for ${selected.name}.`);
    setSelected({ ...selected, latestPayment: payment });
  };
  const printReceipt = (payment) => {
    const receiptWindow = window.open("", "_blank", "width=700,height=800");
    if (!receiptWindow) { setMessage("Please allow pop-ups to print the receipt."); return; }
    receiptWindow.document.write(`<html><head><title>Schoolzone Fee Receipt</title><style>body{font-family:Arial,sans-serif;padding:40px;color:#203247}.receipt{border:1px solid #ccd5df;padding:28px;max-width:560px;margin:auto}h1{text-align:center;color:#1d527c}hr{border:0;border-top:1px solid #ddd;margin:22px 0}.line{display:flex;justify-content:space-between;padding:9px 0}.total{font-size:22px;font-weight:bold}</style></head><body><div class="receipt"><h1>Schoolzone</h1><p style="text-align:center">Fee Payment Receipt</p><hr/><div class="line"><b>Receipt No.</b><span>${payment.id}</span></div><div class="line"><b>Student</b><span>${payment.studentName}</span></div><div class="line"><b>Student ID</b><span>${payment.studentId}</span></div><div class="line"><b>Class</b><span>${payment.className || "—"}</span></div><div class="line"><b>Fee Month</b><span>${payment.month}</span></div><div class="line"><b>Payment Date</b><span>${payment.date}</span></div><div class="line"><b>Payment Method</b><span>${payment.method}</span></div><hr/><div class="line total"><span>Amount Paid</span><span>${money(payment.amount)}</span></div><p style="text-align:center;margin-top:35px">Thank you.</p></div><script>window.onload=()=>window.print()</script></body></html>`);
    receiptWindow.document.close();
  };

  return <div className="fees-page">
    <div className="fees-heading"><div><span className="fees-eyebrow">SCHOOL MANAGEMENT</span><h1>Fees Management</h1><p>Manage class fees, record payments and track outstanding dues.</p></div><button className="fees-primary" onClick={() => setShowStructure(true)}><Settings2 size={17}/> Fee Structure</button></div>
    {message && <div className="fees-message"><span>{message}</span><button onClick={() => setMessage("")} aria-label="Dismiss"><X size={16}/></button></div>}
    <div className="fees-toolbar"><label>Fee Month<input type="month" value={month} onChange={e => setMonth(e.target.value)}/></label><label className="fees-search">Search Student<div><Search size={17}/><input placeholder="Name, ID or father's name" value={search} onChange={e => setSearch(e.target.value)}/></div></label><label>Class<select value={classFilter} onChange={e => setClassFilter(e.target.value)}><option>All</option>{classes.map(c => <option key={c}>{c}</option>)}</select></label><label>Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option><option>Paid</option><option>Partial</option><option>Pending</option><option>Fee not set</option></select></label></div>
    <div className="fees-stats"><div><span className="fees-stat-icon"><Users size={21}/></span><p>Students</p><h2>{students.length}</h2></div><div><span className="fees-stat-icon green"><IndianRupee size={21}/></span><p>Expected Fees</p><h2>{money(totalFee)}</h2></div><div><span className="fees-stat-icon purple"><Wallet size={21}/></span><p>Collected</p><h2>{money(totalPaid)}</h2></div><div><span className="fees-stat-icon orange"><Clock3 size={21}/></span><p>Outstanding</p><h2>{money(totalDue)}</h2></div></div>
    <section className="fees-panel"><div className="fees-panel-head"><div><h3>Student Fee Register</h3><p>Monthly fee status based on the class fee structure.</p></div></div>
      {students.length === 0 ? <div className="fees-empty"><Users size={38}/><h3>No students registered yet</h3><p>Add students in Student Management first. They will appear here automatically.</p></div> : <div className="fees-table-wrap"><table className="fees-table"><thead><tr><th>Student</th><th>Student ID</th><th>Class</th><th>Monthly Fee</th><th>Paid</th><th>Due</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map(student => <tr key={student.id}><td><strong>{student.name}</strong><small>{student.fatherName || ""}</small></td><td>{student.id}</td><td>{student.className} - {student.section}</td><td>{money(student.fee)}</td><td className="fees-paid">{money(student.paid)}</td><td className="fees-due">{money(student.due)}</td><td><span className={`fees-status ${student.status.toLowerCase().replaceAll(" ", "-")}`}>{student.status}</span></td><td><button className="fees-action" disabled={student.due <= 0 || student.fee <= 0} onClick={() => openPayment(student)}><Plus size={15}/> Add Payment</button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="fees-no-results">No students match these filters.</div>}</div>}
      <div className="fees-footer">Showing {filtered.length} of {students.length} students</div>
    </section>
    <section className="fees-panel fees-history"><div className="fees-panel-head"><div><h3>Recent Payments</h3><p>Latest fee transactions for the selected month.</p></div></div>{payments.filter(p => p.month === month).length === 0 ? <p className="fees-no-results">No payments recorded for this month yet.</p> : <div className="fees-table-wrap"><table className="fees-table"><thead><tr><th>Receipt No.</th><th>Student</th><th>Date</th><th>Method</th><th>Amount</th><th>Receipt</th></tr></thead><tbody>{payments.filter(p => p.month === month).slice().reverse().map(p => <tr key={p.id}><td>{p.id}</td><td>{p.studentName}</td><td>{p.date}</td><td>{p.method}</td><td className="fees-paid">{money(p.amount)}</td><td><button className="fees-receipt" onClick={() => printReceipt(p)}><Printer size={15}/> Print</button></td></tr>)}</tbody></table></div>}</section>

    {showStructure && <div className="fees-overlay" onMouseDown={e => e.target === e.currentTarget && setShowStructure(false)}><form className="fees-modal" onSubmit={saveStructure}><div className="fees-modal-head"><div><h2>Class Fee Structure</h2><p>Set the monthly fee for each class.</p></div><button type="button" onClick={() => setShowStructure(false)}><X/></button></div><label>Class<select required value={feeForm.className} onChange={e => setFeeForm(p => ({...p, className:e.target.value}))}><option value="">Select class</option>{classes.map(c => <option key={c}>{c}</option>)}</select></label><label>Monthly Fee (₹)<input required type="number" min="0" step="1" value={feeForm.amount} onChange={e => setFeeForm(p => ({...p, amount:e.target.value}))} placeholder="Enter amount"/></label><div className="fees-modal-actions"><button type="button" className="fees-secondary" onClick={() => setShowStructure(false)}>Cancel</button><button className="fees-primary" type="submit">Save Fee Structure</button></div></form></div>}
    {showPayment && selected && <div className="fees-overlay" onMouseDown={e => e.target === e.currentTarget && setShowPayment(false)}><form className="fees-modal" onSubmit={savePayment}><div className="fees-modal-head"><div><h2>Record Fee Payment</h2><p>{selected.name} · {selected.id}</p></div><button type="button" onClick={() => setShowPayment(false)}><X/></button></div><div className="fees-payment-summary"><span>Monthly fee: <b>{money(selected.fee)}</b></span><span>Already paid: <b>{money(selected.paid)}</b></span><span>Remaining due: <b>{money(selected.due)}</b></span></div><label>Amount Received (₹)<input required type="number" min="1" max={selected.due} step="1" value={paymentForm.amount} onChange={e => setPaymentForm(p => ({...p, amount:e.target.value}))}/></label><label>Payment Date<input required type="date" value={paymentForm.date} onChange={e => setPaymentForm(p => ({...p, date:e.target.value}))}/></label><label>Payment Method<select value={paymentForm.method} onChange={e => setPaymentForm(p => ({...p, method:e.target.value}))}><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Card</option><option>Cheque</option></select></label><label>Note (optional)<input value={paymentForm.note} onChange={e => setPaymentForm(p => ({...p, note:e.target.value}))} placeholder="Transaction reference or note"/></label><div className="fees-modal-actions"><button type="button" className="fees-secondary" onClick={() => setShowPayment(false)}>Cancel</button><button className="fees-primary" type="submit">Save Payment</button></div></form></div>}
  </div>;
}
