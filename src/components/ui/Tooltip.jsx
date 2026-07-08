export function Tooltip({ text, children }) {
  return (
    <div className="relative group inline-block">
      {children}
      <div className="absolute z-20 invisible group-hover:visible bg-green-900 text-white text-xs rounded py-1.5 px-2.5 shadow-lg 
                     bottom-full left-1/2 transform -translate-x-1/2 mb-1
                     max-w-xs w-max whitespace-normal break-words">
        {text}
      </div>
    </div>
  );
}