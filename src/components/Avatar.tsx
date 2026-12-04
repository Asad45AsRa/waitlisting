/* eslint-disable @next/next/no-img-element */
import { assets } from "@/config/site";

export default function Avatar({ index, size = 24 }: { index: number; size?: number }) {
  return <img src={assets.avatar(index)} alt="" width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />;
}
