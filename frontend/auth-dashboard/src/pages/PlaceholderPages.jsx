export function PlaceholderPage({ title, description }) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in">
      <div className="text-center max-w-sm">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
          <span className="text-3xl">🚧</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">{title}</h1>
        <p className="text-muted-foreground text-sm">{description || 'This page is coming soon.'}</p>
      </div>
    </div>
  )
}

export function AnalyticsPage() {
  return <PlaceholderPage title="Analytics" description="Charts and insights coming soon." />
}

export function UsersPage() {
  return <PlaceholderPage title="User Management" description="Manage your users and permissions." />
}

export function ReportsPage() {
  return <PlaceholderPage title="Reports" description="Generate and export detailed reports." />
}

export function NotificationsPage() {
  return <PlaceholderPage title="Notifications" description="Your notification center." />
}

export function SettingsPage() {
  return <PlaceholderPage title="Settings" description="Configure your account and preferences." />
}
