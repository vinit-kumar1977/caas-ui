import React, { useState } from 'react';
import Offcanvas from '../Offcanvas';
import UserSwitcher from './UserSwitcher';
import UserViewer from './UserViewer';
import { Users, Eye } from 'lucide-react'; 

const UserManagementCanvas = ({ open, onClose }) => {
    const [activeTab, setActiveTab] = useState('switcher'); 

    return (
        <Offcanvas
            open={open}
            onClose={onClose}
            title="User Management"
            subtitle="Manage your active session or view as a target user"
            side="right"
            width="30%"
        >
            <div className="flex flex-col h-full">
                
                <div className="flex p-1 mb-2 bg-slate-100 rounded-lg mx-2 mt-2 border border-slate-200/60">
                    <button
                        onClick={() => setActiveTab('switcher')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[12px] font-semibold rounded-md transition-all duration-300 ease-in-out ${
                            activeTab === 'switcher'
                                ? 'bg-white text-primary shadow-sm border border-slate-200/50'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        <Users size={14} />
                        Switch User
                    </button>
                    <button
                        onClick={() => setActiveTab('viewer')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[12px] font-semibold rounded-md transition-all duration-300 ease-in-out ${
                            activeTab === 'viewer'
                                ? 'bg-white text-primary shadow-sm border border-slate-200/50'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                        }`}
                    >
                        <Eye size={14} />
                        View As Target
                    </button>
                </div>

                <div className="flex-1 overflow-hidden relative">
                    <div className={`absolute inset-0 transition-opacity duration-300 ${activeTab === 'switcher' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
                        <UserSwitcher onSelect={onClose} />
                    </div>
                    
                    <div className={`absolute inset-0 transition-opacity duration-300 ${activeTab === 'viewer' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
                        <UserViewer onSelect={onClose} />
                    </div>
                </div>
                
            </div>
        </Offcanvas>
    );
};

export default UserManagementCanvas;