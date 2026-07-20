const fs = require('fs');

const oldCode = fs.readFileSync('src/components/TopNavbar.tsx', 'utf8');

const returnIndex = oldCode.indexOf('  return (\n    <header');
if (returnIndex === -1) {
    console.log("Could not find return block");
    process.exit(1);
}

const beforeReturn = oldCode.substring(0, returnIndex);

const newReturnBlock = `  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-150 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-2 sm:px-4 lg:px-6 shadow-xs dark:border-slate-800 transition-colors gap-1 sm:gap-2">
      {/* LEFT SEGMENT */}
      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        <button
          onClick={toggleSidebar}
          className="lg:hidden w-11 h-11 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer flex-shrink-0"
          aria-label="Toggle Sidebar Menu"
        >
          <Menu className="h-5 w-5 text-brand-600" />
        </button>
        <button
          onClick={toggleSidebarCollapse}
          className="hidden lg:flex w-11 h-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-200/40 dark:border-slate-800/40 cursor-pointer flex-shrink-0"
          title={isSidebarCollapsed ? "Expand Navigation Panel" : "Collapse Navigation Panel"}
        >
          {isSidebarCollapsed ? <ChevronRight className="h-4 w-4 text-brand-600" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <div className="hidden sm:flex items-center flex-shrink-0 mr-2">
          <div className="block dark:hidden">
            <CareOSSymbol colorTheme="light" className="h-7 w-7" />
          </div>
          <div className="hidden dark:block">
            <CareOSSymbol colorTheme="dark" className="h-7 w-7" />
          </div>
        </div>
      </div>

      {/* CENTER SEGMENT: SEARCH */}
      <div className="flex-1 flex justify-end md:justify-center min-w-0 px-1 sm:px-2">
        <button
          onClick={onOpenSearch}
          className="flex items-center justify-center md:justify-start gap-2 h-11 w-11 md:w-full md:max-w-sm lg:max-w-md px-0 md:px-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-slate-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer flex-shrink-0 md:flex-shrink"
        >
          <Search className="h-4 w-4 text-slate-400 flex-shrink-0" />
          <span className="hidden md:block text-xs truncate">Cmd+K Search...</span>
        </button>
      </div>

      {/* RIGHT SEGMENT */}
      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        {/* CLINIC SELECTOR */}
        {user?.role !== 'Admin' && (
          <div className="relative">
            <button
              onClick={() => {
                setIsClinicOpen(!isClinicOpen);
                setIsNotificationsOpen(false);
                setIsThemeOpen(false);
                setIsRoleOpen(false);
              }}
              className="flex items-center justify-center lg:justify-start gap-2 h-11 w-11 lg:w-auto lg:px-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer flex-shrink-0"
            >
              <Building2 className="h-4 w-4 text-brand-500 flex-shrink-0" />
              <div className="hidden lg:block max-w-[120px]">
                <div className="text-[10px] text-slate-400 font-medium font-sans uppercase tracking-wider leading-3 truncate">Clinic Context</div>
                <div className="text-xs font-bold text-slate-750 dark:text-slate-200 truncate leading-4 font-sans">
                  {activeClinic ? activeClinic.name : 'System Admin'}
                </div>
              </div>
              <ChevronDown className="hidden lg:block h-3 w-3 text-slate-400 mt-1 flex-shrink-0" />
            </button>
            {isClinicOpen && (
              <div className="absolute right-0 sm:right-auto sm:left-0 lg:right-0 lg:left-auto mt-2 w-64 max-w-[calc(100vw-32px)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1 z-50 animate-fade-in">
                <span className="block text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 py-1.5">
                  Available Clinics
                </span>
                {clinics.map((clinic) => (
                  <button
                    key={clinic.id}
                    onClick={() => {
                      switchClinic(clinic.id);
                      setIsClinicOpen(false);
                    }}
                    className={\`flex items-center justify-between w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer \${
                      activeClinic?.id === clinic.id
                        ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }\`}
                  >
                    <div className="truncate pr-2">
                      <div className="truncate">{clinic.name}</div>
                      <div className="text-[10px] text-slate-400 capitalize font-mono truncate">{clinic.plan} plan</div>
                    </div>
                    {activeClinic?.id === clinic.id && <Check className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ROLE SIMULATOR (HIDDEN ON MOBILE) */}
        <div className="relative hidden md:block">
          <button
            onClick={() => {
              setIsRoleOpen(!isRoleOpen);
              setIsClinicOpen(false);
              setIsNotificationsOpen(false);
              setIsThemeOpen(false);
            }}
            className="flex items-center gap-1.5 px-2.5 h-11 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-xs cursor-pointer flex-shrink-0"
          >
            <Users className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />
            <span className="hidden xl:block text-slate-500 dark:text-slate-400 font-sans">Role:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[70px] lg:max-w-[90px]">
              {user?.role || 'None'}
            </span>
            <ChevronDown className="h-3 w-3 text-slate-400 mt-0.5 flex-shrink-0" />
          </button>
          {isRoleOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1 z-50 animate-fade-in max-w-[calc(100vw-32px)]">
              <span className="block text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1 font-sans">
                Select Security Role
              </span>
              {(['Admin', 'Clinic Owner', 'Doctor', 'Receptionist', 'Assistant', 'Lab Technician', 'Accountant'] as UserRole[]).map((role) => {
                const isActive = user?.role === role;
                return (
                  <button
                    key={role}
                    onClick={() => handleRoleChange(role)}
                    className={\`flex items-center justify-between w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer \${
                      isActive
                        ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }\`}
                  >
                    <span>{role}</span>
                    {isActive && <Check className="h-3.5 w-3.5 text-brand-500 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* THEME SELECTOR */}
        <div className="relative">
          <button
            onClick={() => {
              setIsThemeOpen(!isThemeOpen);
              setIsClinicOpen(false);
              setIsNotificationsOpen(false);
              setIsRoleOpen(false);
            }}
            className="h-11 w-11 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-all border border-slate-200/40 dark:border-slate-800/40 cursor-pointer flex items-center justify-center flex-shrink-0"
          >
            {theme === 'dark' ? (
              <Moon className="h-4 w-4" />
            ) : theme === 'light' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Laptop className="h-4 w-4" />
            )}
          </button>
          {isThemeOpen && (
            <div className="absolute right-0 mt-2 w-36 max-w-[calc(100vw-32px)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1 z-50 animate-fade-in">
              <span className="block text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 py-1">
                Theme Scheme
              </span>
              {[
                { name: 'Light', value: 'light', icon: Sun },
                { name: 'Dark', value: 'dark', icon: Moon },
                { name: 'System', value: 'system', icon: Laptop }
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = theme === item.value;
                return (
                  <button
                    key={item.value}
                    onClick={() => {
                      setTheme(item.value);
                      setIsThemeOpen(false);
                    }}
                    className={\`flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer \${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-950/45 text-brand-600 dark:text-brand-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }\`}
                  >
                    <Icon className={\`h-3.5 w-3.5 flex-shrink-0 \${isSelected ? 'text-brand-500' : 'text-slate-400'}\`} />
                    <span>{item.name}</span>
                    {isSelected && <Check className="ml-auto h-3 w-3 text-brand-500 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* NOTIFICATIONS */}
        <div className="relative">
          <button
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              setIsClinicOpen(false);
              setIsThemeOpen(false);
              setIsRoleOpen(false);
            }}
            className="relative h-11 w-11 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-all border border-slate-200/40 dark:border-slate-800/40 cursor-pointer flex-shrink-0"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
            )}
          </button>
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-32px)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50 animate-fade-in flex flex-col max-h-[460px]">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">System Alerts</span>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-[10px] text-brand-600 dark:text-brand-400 hover:underline cursor-pointer font-semibold"
                    >
                      Read All
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      className="p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 flex-shrink-0" />
                    </button>
                  )}
                </div>
              </div>
              {/* Categorization tabs */}
              <div className="flex gap-1 border-b border-slate-100 dark:border-slate-800 px-3 py-1.5 bg-slate-50/50 dark:bg-slate-900/50 text-[10px] font-semibold text-slate-500 overflow-x-auto scrollbar-none flex-shrink-0">
                {(['all', 'appointment', 'billing', 'lab', 'system'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={\`px-2.5 py-1 rounded-lg capitalize transition-all cursor-pointer whitespace-nowrap \${
                      activeCategory === cat
                        ? 'bg-brand-600 text-white font-bold'
                        : 'hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-400'
                    }\`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {/* Notifications scroll list */}
              <div className="flex-grow overflow-y-auto max-h-[280px]">
                {filteredNotifications.length === 0 ? (
                  <div className="py-12 px-4 text-center text-slate-400 text-xs">
                    <Bell className="h-6 w-6 text-slate-200 dark:text-slate-700 mx-auto mb-2" />
                    No active {activeCategory !== 'all' ? \`"\${activeCategory}"\` : ''} alerts
                  </div>
                ) : (
                  <div className="flex flex-col">
                    {filteredNotifications.map((n) => {
                      const badgeColor = {
                        success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
                        warning: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
                        error: 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300',
                        info: 'bg-brand-100 text-brand-800 dark:bg-brand-950/40 dark:text-brand-300',
                      }[n.type || 'info'];
                      return (
                        <div
                          key={n.id}
                          className={\`p-3 border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors flex gap-2.5 items-start cursor-pointer \${
                            !n.read ? 'bg-brand-50/20 dark:bg-brand-950/10' : ''
                          }\`}
                          onClick={() => dbService.markNotificationRead(n.id)}
                        >
                          <span className={\`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase flex-shrink-0 mt-0.5 \${badgeColor}\`}>
                            {n.type}
                          </span>
                          <div className="flex-grow min-w-0">
                            <h5 className="text-xs font-bold text-slate-750 dark:text-slate-200 truncate">{n.title}</h5>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-4">{n.message}</p>
                            <span className="text-[9px] text-slate-400 block mt-1 font-mono">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* USER PROFILE */}
        {user && (
          <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-1 sm:pl-3 ml-1 sm:ml-0 h-11 flex-shrink-0">
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              referrerPolicy="no-referrer"
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border border-slate-200 dark:border-slate-800 flex-shrink-0"
            />
            <div className="hidden xl:block max-w-[120px]">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 font-sans leading-3 truncate">{user.fullName}</div>
              <div className="text-[9px] text-slate-400 leading-4 font-mono truncate">{user.email}</div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
`;

fs.writeFileSync('src/components/TopNavbar.tsx', beforeReturn + newReturnBlock);
