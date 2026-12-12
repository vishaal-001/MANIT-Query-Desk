import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import webService from "../services/WebService";
import QueryItem from "./QueryItem";

export default function FacultyQueries() {
    const user = useSelector(store => store.userinfo.value);
    const [queries, setQueries] = useState([]);

    useEffect(() => {
        let active = true;

        const loadQueries = async () => {
            try {
                const response = await webService.getCallWithToken(
                    webService.URLS.ALL_QUERIES,
                    user.token
                );
                if (active && response?.status && Array.isArray(response.data)) {
                    setQueries(response.data);
                }
            } catch (err) {
                console.error("Failed to load queries", err);
            }
        };

        loadQueries();
        return () => {
            active = false;
        };
    }, [user.token]);

    const addAnswer = (answer, qid) => {
        setQueries(prev =>
            prev.map(qu =>
                qu.id === qid
                    ? { ...qu, answers: [...(qu.answers || []), answer] }
                    : qu
            )
        );
    };

    return (
        <div className="query bg-dark min-vh-100">
            {/* HEADER */}
            <section className="page-heading py-5 text-white bg-gray shadow-sm">
                <div className="container text-center">
                    <h1 className="display-6 fw-bold">
                        {user?.name || "Faculty"}, handle queries
                    </h1>
                    <p className="mt-2 opacity-75">
                        Review student doubts and respond with clarity.
                    </p>
                </div>
            </section>

            {/* QUERY LIST */}
            <section className="get-info py-4">
                <div className="container">
                    <div className="row justify-content-center gy-4">
                        {queries.length === 0 ? (
                            <div className="col-12 text-center py-5">
                                <h5 className="text-muted">No queries available.</h5>
                            </div>
                        ) : (
                            queries.map(q => (
                                <QueryItem
                                    key={q.id}
                                    q={q}
                                    addAnswer={addAnswer}
                                />
                            ))
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
