import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
	{ to: '/', label: 'Dashboard', icon: '▦' },
	{ to: '/interns', label: 'Interns', icon: '👤' },
	{ to: '/interns?status=Allotted', label: 'Allotted', icon: '✔' },
	{ to: '/guides', label: 'Guides', icon: '🎓' },
	{ to: '/waitlist', label: 'Waitlist', icon: '⏳' },
	{ to: '/project-review', label: 'Project Review', icon: '📊' },
	{ to: '/smart-card-attendance', label: 'Smart Card Attendance', icon: '💳' },
	{ to: '/attendance-evaluation', label: 'Attendance Evaluation', icon: '📋' },
	{ to: '/guide-feedback', label: 'Guide Feedback', icon: '👨‍🏫' },
	{ to: '/final-evaluation', label: 'Final Internship Evaluation', icon: '🏅' },
];

export default function Layout() {
	return (
		<div className="min-h-screen flex flex-col md:flex-row">
			{/* Sidebar */}
			<aside className="hidden md:flex w-64 bg-tata-navy text-white flex-col shrink-0">
				{/* Brand */}
				<div className="px-6 py-5 border-b border-white/10">
					<div className="flex items-center gap-3">
						<div className="w-9 h-9 rounded-lg bg-tata-orange flex items-center justify-center font-bold text-white text-sm">
							TM
						</div>
						<div>
							<p className="font-semibold text-sm leading-tight">Tata Motors</p>
							<p className="text-xs text-white/60 leading-tight">Pimpri Plant · HR</p>
						</div>
					</div>
				</div>

				{/* Nav */}
				<nav className="flex-1 px-3 py-4 space-y-1">
					{navItems.map(({ to, label, icon }) => (
						<NavLink
							key={to}
							to={to}
							end={to === '/'}
							className={({ isActive }) =>
								`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
									isActive
										? 'bg-white/15 text-white font-medium'
										: 'text-white/70 hover:bg-white/10 hover:text-white'
								}`
							}
						>
							<span className="text-base">{icon}</span>
							{label}
						</NavLink>
					))}
				</nav>

				{/* Footer */}
				<div className="px-6 py-4 border-t border-white/10">
					<p className="text-xs text-white/40">Intern Guide Matching v1.0</p>
				</div>
			</aside>

			{/* Mobile Header */}
			<header className="md:hidden sticky top-0 z-40 px-4 py-3 bg-tata-navy text-white font-semibold text-sm">
				Tata Motors · HR
			</header>
			<nav className="md:hidden flex overflow-x-auto bg-tata-navy border-t border-white/10 px-2 py-2 gap-1">
				{navItems.map(({ to, label }) => (
					<NavLink
						key={to}
						to={to}
						className={({ isActive }) =>
							`whitespace-nowrap px-3 py-2 rounded text-xs ${
								isActive ? 'bg-white/20 text-white' : 'text-white/70'
							}`
						}
					>
						{label}
					</NavLink>
				))}
			</nav>

			{/* Main */}
			<main className="flex-1 min-w-0 overflow-auto">
				<Outlet />
			</main>
		</div>
	);
}
