import React, { useState } from 'react';
import { Search, Bell, Menu, } from 'lucide-react';
import { FaUsersGear } from "react-icons/fa6";
import { useCommon } from '../../context/CommonContext';
import BreadcrumbSec from './BreadcrumbSec';
import WorkspaceSwitcher from '../workspace/WorkspaceSwitcher';
import CompanySwitcher from '../workspace/CompanySwitcher';
import useUnreadCount from '../../hooks/useUnreadCount';
import { IoChatbubbleEllipsesOutline } from 'react-icons/io5';
import Notification from './Notification';
import ChatSection from '../chatSection/ChatSection';
import ThemeToggle from './ThemeToggle';
import { useSelector } from 'react-redux';
import ProductSwitcher from '../workspace/ProductSwitcher';

const AppNavbar = () => {
  const { toggleMobile, breadcrumbs } = useCommon();

  const user = useSelector((state) => state.auth?.user);
  const isSuperAdmin = user?.isSA === true;

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openCommentSection, setOpenCommentSection] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const { count: unreadCount, refetch: refetchUnread } = useUnreadCount();
  const pageTitle = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].label : "";

  return (
    <>
      <header className="flex items-center justify-between px-3 py-0.5 bg-card text-card-foreground border-b border-border sticky top-0 z-30 shadow-sm animate-in fade-in slide-in-from-top-2 duration-500">
        <div className="flex flex-1 items-center gap-1 sm:gap-2 min-w-0">
          <button
            onClick={toggleMobile}
            className="md:hidden shrink-0 p-0.5 bg-muted rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>

          {pageTitle && (
            <div className="sm:hidden truncate font-bold text-primary max-sm:text-[10px]">
              {pageTitle}
            </div>
          )}

          <div className="hidden sm:flex flex-col min-w-0">
            <BreadcrumbSec breadcrumbData={breadcrumbs} />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="hidden sm:block">
            <WorkspaceSwitcher />

          </div>
          <div className="hidden sm:block">
            <CompanySwitcher />

          </div>
          <div className="h-6 w-px bg-border hidden sm:block"></div>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              onClick={() => setIsNotifOpen(true)}
              title="Notifications"
              className="relative p-1 bg-muted border border-border rounded shadow-sm text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-accent transition-all"
            >
              <Bell className="w-3 h-3" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[13px] h-[13px] px-0.5 flex items-center justify-center text-[8px] font-semibold leading-none text-white bg-red-500 rounded-full border border-card">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setOpenCommentSection(true)}
              title="Chat"
              className="relative p-1 bg-muted border border-border rounded shadow-sm text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-accent transition-all"
            >
              <IoChatbubbleEllipsesOutline className="w-3 h-3" />
            </button>
            <ProductSwitcher />
          </div>
        </div>
      </header>
      <Notification
        isOpen={isNotifOpen}
        onClose={() => { setIsNotifOpen(false); refetchUnread(); }}
      />
      <ChatSection
        isOpen={openCommentSection}
        onClose={() => setOpenCommentSection(false)}
        title='Chat Sections'
        subtitle='Chat with anyone'
        width='30%'
      />
    </>
  );
};

export default AppNavbar;
