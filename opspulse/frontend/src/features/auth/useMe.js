import { useEffect, useState } from "react";
import { api } from "../../app/apiClient";

export function useMe() {
  const [me, setMe] = useState({ loading: true, user: null, error: null });

  useEffect(() => {
    let alive = true;
    api
      .get("/auth/me")
      .then((r) => alive && setMe({ loading: false, user: r.data.user, error: null }))
      .catch((e) => alive && setMe({ loading: false, user: null, error: e }));
    return () => {
      alive = false;
    };
  }, []);

  return me;
}