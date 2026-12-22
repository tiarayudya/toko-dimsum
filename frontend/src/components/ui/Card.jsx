export default function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`bg-white rounded-card border border-border p-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
