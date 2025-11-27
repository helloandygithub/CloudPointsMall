import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import ShareOrder from "@/pages/share-order";
import SubsidyZone from "@/pages/subsidy-zone";
import CloudSubsidy from "@/pages/cloud-subsidy";
import PointsMall from "@/pages/points-mall";
import ProductDetail from "@/pages/product-detail";
import ProductDetailNew from "@/pages/product-detail-new";
import UserCenter from "@/pages/user-center";
import UserCloudSubsidy from "@/pages/user-cloud-subsidy";
import UserShareOrderHistory from "@/pages/user-share-order-history";
import Service from "@/pages/service";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminOrdersSimple from "@/pages/admin-orders-simple";
import AdminDashboardNew from "@/pages/admin-dashboard-new";
import ApiTestPage from "@/pages/api-test";
import ActivitiesDebug from "@/pages/activities-debug";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/share-order" component={ShareOrder} />
      <Route path="/cloud-subsidy" component={CloudSubsidy} />
      <Route path="/subsidy-zone" component={SubsidyZone} />
      <Route path="/points-mall" component={PointsMall} />
      <Route path="/product/:id" component={ProductDetailNew} />
      <Route path="/user-center" component={UserCenter} />
      <Route path="/user-cloud-subsidy" component={UserCloudSubsidy} />
      <Route path="/user-share-order-history" component={UserShareOrderHistory} />
      <Route path="/service" component={Service} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin-orders" component={AdminOrdersSimple} />
      <Route path="/admin-new" component={AdminDashboardNew} />
      <Route path="/api-test" component={ApiTestPage} />
      <Route path="/activities-debug" component={ActivitiesDebug} />
      <Route component={NotFound} />
    </Switch>
  );
}

import { CustomerServiceWidget } from "@/components/CustomerServiceWidget";
import { MobileTabBar } from "@/components/layout/MobileTabBar";

function App() {
  const [location] = useLocation();
  const isAdmin = location.startsWith('/admin');

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className={`min-h-screen flex flex-col bg-background ${!isAdmin ? 'pb-16 md:pb-0' : ''}`}>
          {!isAdmin && <Navbar />}
          <main className="flex-1">
            <Router />
          </main>
          {!isAdmin && <Footer />}
          {!isAdmin && <MobileTabBar />}
          {!isAdmin && <CustomerServiceWidget />}
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
