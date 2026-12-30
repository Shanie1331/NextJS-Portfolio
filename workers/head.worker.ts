import { avatarExhibit, loadAvatar } from "../lib/avatar3d/exhibit";
import { serveTurntable } from "../lib/turntable/serve";

// Fetches and decodes the avatar here, off the main thread, then draws it on the turntable.
serveTurntable(async () => {
  const avatar = await loadAvatar("/head/avatar.glb");
  return (renderer) => avatarExhibit(renderer, avatar);
});
