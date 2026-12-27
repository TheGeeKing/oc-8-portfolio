export const Section = ({ title, id }: { title: string; id?: string }) => {
  return (
    <div className="mt-20 mb-2 border-t border-white/10 pt-6">
      <h2
        id={id}
        className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl"
      >
        {title}
      </h2>
    </div>
  );
};
