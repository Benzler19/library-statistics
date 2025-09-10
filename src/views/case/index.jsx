import React from 'react'
import { Route, Switch } from 'react-router-dom'

const Detail = React.lazy(() => import('./detail'))
const View = React.lazy(() => import('./view'))
const Case = ({ SESSION }) => {
  const { permission_view, permission_manage } = SESSION.PERMISSION
  return (
    <Switch>
      <Route path={`/case/detail/:case_table_uuid`} render={props => <Detail {...props} {...SESSION} />} /> 
      <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> 
    </Switch>
  )
}

export default Case
 