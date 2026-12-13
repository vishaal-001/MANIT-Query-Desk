import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import webService from "../services/WebService"
import { DashboardError, DashboardHeader } from "../shared/DashboardWidgets"
import { QueryFilters, QueryList } from "../shared/QueryComponents"

const empty = { search: "", category: "", status: "", query_type: "", priority: "", escalated: "", sort: "" }
export default function FacultyQueries() { const user = useSelector((store) => store.userinfo.value); const [queries, setQueries] = useState([]); const [filters, setFilters] = useState(empty); const [loading, setLoading] = useState(true); const [message, setMessage] = useState(""); const load = useCallback(async () => { setLoading(true); const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)); const result = await webService.getCallWithToken(`${webService.URLS.ALL_QUERIES}?${params}`, user.token); if (result.status) setQueries(result.data || []); else setMessage(result.msg); setLoading(false) }, [filters, user.token]); useEffect(() => { load() }, [load]); const department = user.department ? user.department.toUpperCase() : "your department"; return <div className="mqd-query-page"><DashboardHeader eyebrow="Faculty query desk" title={`Department queries`} description={`Review public department queries and queries assigned to you in ${department}.`} user={user} action={<Link className="mqd-button mqd-button--secondary" to="/faculty/home">Dashboard</Link>} /><DashboardError message={message} /><QueryFilters filters={filters} setFilters={setFilters} onClear={() => setFilters(empty)} /><QueryList queries={queries} loading={loading} role="faculty" token={user.token} onReload={load} /></div> }
