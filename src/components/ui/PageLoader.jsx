import "../style.css";

export const PageLoader = () => {
  return (
    <div className='flex flex-col items-center justify-center h-[calc(100vh-100px)]'>
      <div className='loader'>
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className={`bar${i + 1} bg-gray-500 dark:bg-gray-300`}
          ></div>
        ))}
      </div>
    </div>
  );
};
