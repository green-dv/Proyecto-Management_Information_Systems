'use client';
import Image from "next/image";
import { NextResponse } from "next/server";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
          // Esto impide que el navegador use la versión en caché al volver atrás
          window.history.pushState(null, '', window.location.href);
          window.onpopstate = function () {
          window.history.pushState(null, '', window.location.href);
          };
      }, []);

  async function ETL() {
    console.log("Click");
  const url = 'http://localhost:3000/api/etl/dimensions';
  const url2 = 'http://localhost:3000/api/etl/facts';

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data: NextResponse = await response.json();
    console.log(data);


    const response2 = await fetch(url2, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
    });

    if (!response2.ok) {
      throw new Error(`HTTP error! Status: ${response2.status}`);
    }

    const data2: NextResponse = await response2.json();
    console.log(data2);

  } catch (error) {
    console.error('Failed to post data:', error);
    return null;
  }
}

  return (
    <div>
      <button onClick={() => ETL()}>
        Cargar datos
      </button>
    </div>
  );
}
