import React from "react"
import { Route, Switch } from "react-router-dom"

const View = React.lazy(() => import("./view"))
const reference = ({ SESSION }) => {
  // const { permission_view, permission_edit, permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      <Route path={`/`} render={(props) => <View {...props} {...SESSION} />} />
    </Switch>
  )
}

export default reference
 