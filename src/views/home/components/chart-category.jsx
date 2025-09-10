import React, { useState, useEffect } from "react";
import { BookModel } from "../../../models";
import * as translater from "./translater";
const book_model = new BookModel();
const ChartCategory = () => {
  const language = localStorage.getItem("language") || "th";
  const translate = translater.layout[0][language];
  const [state, setState] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const book = await book_model.getBookBy();
      const bookTypeCounts = book.data.reduce((counts, item) => {
        const bookType = item.book_type;
        counts[bookType] = (counts[bookType] || 0) + 1;
        return counts;
      }, {});

      const filterbook1 = bookTypeCounts[1] || 0;
      const filterbook2 = bookTypeCounts[2] || 0;
      const filterbook3 = bookTypeCounts[3] || 0;
      setState({...state,book: book.data,filterbook1,filterbook2,filterbook3,});
    } catch (err) {
      setError("Error...");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="overflow-hidden px-4 mt-6">
      <div className=" text-black h-[7rem] overflow-hidden" style={{alignContent: "center"}}>
        <div className="flex justify-between">
        <p className=" md:text-4xl font-medium mt-2">
            {translate.book}: {state.filterbook1}
          </p>
          <img className="h-[3rem] md:h-[4rem]" src="/image/books-stack-of-three.png" />
        </div>
      </div>
      <div className="bg-black h-0.5 w-[40rem] opacity-20"/>
      <div className="text-black h-[7rem] mt-2 overflow-hidden" style={{alignContent: "center"}}>
        <div className="flex justify-between">
          <p className=" md:text-4xl font-medium mt-2 ">
            {translate.journal}: {state.filterbook2}
          </p>
          <img className="h-[3rem] md:h-[4rem]" src="/image/newspaper.png" />
        </div>
      </div>
      <div className="bg-black h-0.5 w-[40rem] opacity-20"/>
      <div className="text-black h-[7rem] overflow-hidden " style={{alignContent: "center"}}>
        <div className="flex justify-between">
          <p className=" md:text-4xl font-medium mt-2 ">
            {translate.items}: {state.filterbook3}
          </p>
          <img className="h-[3rem] md:h-[4rem]" src="/image/Audiovisual.png" />
        </div>
      </div>
      <div className="bg-black h-0.5 w-[40rem] opacity-20"/>
    </div>
  );
};

export default ChartCategory;
