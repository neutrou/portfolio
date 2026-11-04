import Bubble from "./components/bubble";

const SOCIAL_LINKS = [
  { href: 'https://github.com/neutrou/', icon: 'github', label: 'GitHub' },
  {
    href: 'https://www.linkedin.com/in/victor-algranti',
    icon: 'linkedin',
    label: 'LinkedIn',
  },
];

export default function Home() {
  return (
    <div className="size-full flex flex-col gap-10">
      <div className="w-full flex justify-end sm:pb-20">
        <Bubble />
      </div>
      <div className="size-full flex flex-col gap-10">
        <div className="min-h-full grid grid-rows-2 sm:grid-rows-none sm:grid-cols-2 gap-4">
          {/* <div className=""> */}
          <div className="bg-red-500 sm:pl-15">
            <p className="text-4xl sm:text-6xl font-bold text-white">Victor Algranti</p>
            <p className="text-2xl text-primary">Full stack engineer</p>
          </div>
          <div className="bg-blue-500">

          </div>
        </div>
      </div>
    </div>
  );
}
