import * as translater from "./translater"

const accessMenu = ({ PERMISSIONS }) => {
  const menuItems = []
  const language = localStorage.getItem("language") || "th"
  const _checkPermission = (data) => {
    if (Array.isArray(PERMISSIONS)) {
      const permission = PERMISSIONS.find(
        (item) =>
          item.menu_name_en === data &&
          item.permission_view === 1 &&
          item.menu_system === "14"
      );
      return permission !== undefined;
    }
    return false;
  };

  if (_checkPermission("home") || true) {
    menuItems.push({
      tag: "NavItem",
      imgBlack: "/image/home_w.png",
      imgWhite: "/image/home_b.png",
      alt: translater.layout[0].sideBar[language].home,
      altEng: "",
      to: "/",
    })
  }
  if (_checkPermission("member")) {
    menuItems.push({
      tag: "NavItem",
      imgBlack: "/image/add-friend-b.png",
      imgWhite: "/image/add-friend-w.png",
      altEng: "member",
      alt: translater.layout[0].sideBar[language].member,
      to: "/member",
    })
  }
  if (_checkPermission("report-class")) {
    menuItems.push({
      tag: "NavItem",
      imgBlack: "/image/report-class-b.png",
      imgWhite: "/image/report-class-w.png",
      altEng: "report-class",
      alt: translater.layout[0].sideBar[language].reportClass,
      to: "/report-class",
    })
  }
  if (_checkPermission("report-student")) {
    menuItems.push({
      tag: "NavItem",
      imgBlack: "/image/report-student-b.png",
      imgWhite: "/image/report-student-w.png",
      altEng: "report-student",
      alt: translater.layout[0].sideBar[language].reportStudent,
      to: "/report-student",
    })
  }

  return menuItems
}

export default accessMenu
