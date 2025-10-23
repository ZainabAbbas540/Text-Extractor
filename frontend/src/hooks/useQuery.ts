// --- START OF FILE frontend/src/hooks/useQuery.ts ---

import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

export const useQuery = <T>(url: string) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error("Authentication token not found. Please log in.");
        }

        // Makes a GET request to a protected backend endpoint
        const response = await axios.get<T>(`${API_URL}${url}`, {
          headers: { 'x-auth-token': token }, // Automatically adds the JWT token
        });
        
        if (isMounted) {
          setData(response.data);
        }
      } catch (err: any) {
        const errorMessage = err.response?.data?.msg || err.message || `Failed to fetch data from ${url}`;
        if (isMounted) {
          setError(errorMessage);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [url]);

  return { data, loading, error };
};