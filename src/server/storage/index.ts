import { ImageStorage } from "./image-storage";
import { LocalImageStorage } from "./local-image-storage";

export const imageStorage: ImageStorage = new LocalImageStorage();
