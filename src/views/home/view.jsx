import React, { useState, useEffect } from "react";
import { Card, Divider } from "primereact";
import { ChartTotalBook, ChartCategory, ChartMonthly } from "./components";
import * as translater from "./components/translater";
import { LogLoginModel, UserModel, DoorModel } from "../../models";

const log_login_model = new LogLoginModel();
const user_model = new UserModel();
const door_model = new DoorModel();

const View = () => {
  const language = localStorage.getItem("language") || "th";
  const translate = translater.layout[0][language];
  const [state, setState] = useState({});
  const fetchData = async () => {
    const latest_login = await log_login_model.getLogLoginBy();
    const user = await user_model.getUserBy();
    const door = await door_model.getPersPerson();
    const latest = await door_model.getPersPersonLatestBy();
    const filter_member = door.data.filter((item) => user.data.some((row) => row.student_name === item.student_name && row.user_status === 1));
    const filter_guest = door.data.filter((item) => user.data.some((row) => row.student_name === item.student_name && row.user_status === 0));
    setState({
      ...state,
      latest_login: latest_login.data,
      members: filter_member.length,
      visits: door.data.length,
      member_data: filter_member,
      guest_data: filter_guest,
      latest_door: latest.data,
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const convert_format = (date) => {
    const formattedDate = new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    return formattedDate;
  };
  return (
    <div className="lg:fixed lg:h-[calc(100vh_-_90px)] lg:w-[calc(100vw_-_180px)]">
      <div className="grid grid-cols-1 lg:grid-rows-[30%_70%] lg:grid-cols-7 gap-2 h-full">
        <div className="col-span-1 lg:col-span-5">
          <Card
            pt={{
              root: { className: "bg-[#f8f8f9] h-full" },
              body: { className: "h-full p-6" },
              content: { className: "lg:h-full p-0" },
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
              <Card
                pt={{
                  root: { className: "rounded-md bg-[#9dcccd] text-white shadow-md h-full" },
                  body: { className: "max-sm:h-full lg:h-full p-2" },
                  content: { className: "lg:h-full p-1 grid content-center" },
                }}
              >
                <p className="text-lg sm:text-2xl font-bold mt-2 ml-2">{translate.allUser}</p>
                <div className="flex justify-between items-center">
                  <p className="text-2xl sm:text-4xl ml-3">{state.members || "0"}</p>
                  <img className="h-12 sm:h-[5rem] " src="/image/membership.png" />
                </div>
              </Card>
              <Card
                // title={translate.userUsing}
                pt={{
                  root: { className: "rounded-md bg-[#e69e9e] text-white shadow-md h-full" },
                  // title: {className: "text-lg sm:text-2xl font-bold mt-2 ml-2"},
                  body: { className: "max-sm:h-full lg:h-full p-2" },
                  content: { className: "lg:h-full p-1 grid content-center" },
                }}
              >
                <p className="text-lg sm:text-2xl font-bold mt-2 ml-2">{translate.userUsing}</p>
                <div className="flex justify-between items-center w-full">
                  <p className="text-2xl sm:text-4xl ml-3">{state.visits || "0"}</p>
                  <img className="h-12 sm:h-[5rem]" src="/image/list.png" />
                </div>
              </Card>
            </div>
          </Card>
        </div>
        <div className="col-span-1 lg:col-span-5 lg:row-start-2 ">
          <Card
            pt={{
              root: { className: "bg-[#f8f8f9] h-full" },
              body: { className: "h-full p-6" },
              content: { className: "lg:h-full p-0" },
            }}
          >
            <Card
              pt={{
                root: { className: "rounded-md bg-white shadow-md h-full" },
                body: { className: "max-sm:h-full lg:h-full p-2" },
                content: { className: "lg:h-full p-0" },
              }}
            >
              <ChartMonthly member={state.member_data} guest={state.guest_data}/>
            </Card>
          </Card>
        </div>
        <div className="col-span-1 lg:row-span-2 lg:row-start-1 lg:col-span-2 max-lg:h-[95%] h-full">
          <Card
            pt={{
              root: { className: "rounded-md bg-[#f8f8f9] shadow-md h-full" },
              body: { className: "max-lg:h-[86%] lg:h-[90%] p-2" },
              content: { className: "max-lg:h-full lg:h-full p-0" },
            }}
          >
            <div className="flex bg-[#E4A0B7] pt-2 pb-2 2xl:pl-6 rounded-t-lg mb-3 ">
              <img src="/image/customer.png" />
              <p className="text-xl text-white ml-3 mt-1">{translate.lastLogin}</p>
            </div>
            <div className="overflow-y-auto scrollbar h-full">
              {state.latest_door?.map((item, idx) => {
                return (
                  <div key={idx}>
                    <div className="grid grid-cols-3 text-sm pl-2">
                      <div className="col-span-2 flex items-center">
                        <p className="!text-left font-thin">{item.student_name}</p>
                      </div>
                      <div>
                        <p className="!text-left font-thin">{convert_format(item.first_in_time)}</p>
                      </div>
                    </div>
                    <Divider />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default View;
