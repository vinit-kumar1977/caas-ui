import { useCommon } from '@/context/CommonContext';
import { DASHBOARD, HOME } from '@/routes/webRoutes';
import React, { useEffect } from 'react'

const Dashboard = () => {
   const { setBreadcrumbs} = useCommon();
   useEffect(() => {
      setBreadcrumbs([
        { href: HOME, label: "Home" },
        { href: DASHBOARD, label: "Dashboard" },
      ]);
    }, [setBreadcrumbs]);
  return (
    <div>Dashboard</div>
  )
}

export default Dashboard