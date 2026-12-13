
import { auth, db, storage } from "./firebase.js";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

const form = document.querySelector("#productForm");
const message = document.querySelector("#message");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const user = auth.currentUser;

  if (!user) {
    message.textContent = "Pehle login karein.";
    return;
  }

  const staffDoc = await getDoc(doc(db, "staff", user.uid));

  if (!staffDoc.exists()) {
    message.textContent = "Aap ka staff account approve nahi hua.";
    return;
  }

  const name = form.name.value.trim();
  const price = Number(form.price.value);
  const currency = form.currency.value;
  const files = [...form.images.files];

  if (!name || !Number.isFinite(price) || price <= 0) {
    message.textContent = "Product name aur sahi price enter karein.";
    return;
  }

  if (files.length > 4) {
    message.textContent = "Maximum 4 photos upload kar sakte hain.";
    return;
  }

  if (files.some(file =>
    !file.type.startsWith("image/") ||
    file.size > 10 * 1024 * 1024
  )) {
    message.textContent = "Sirf images, har image maximum 10 MB.";
    return;
  }

  const submitButton = form.querySelector('[type="submit"]');
  submitButton.disabled = true;

  try {
    const imageUrls = [];

    for (const file of files) {
      const path = `product-images/${user.uid}/${crypto.randomUUID()}-${file.name}`;
      const imageRef = ref(storage, path);

      await uploadBytes(imageRef, file);
      imageUrls.push(await getDownloadURL(imageRef));
    }

    await addDoc(collection(db, "products"), {
      name,
      price,
      currency,
      category: form.category.value,
      description: form.description.value.trim(),
      country: form.country.value.trim(),
      city: form.city.value.trim(),
      imageUrls,
      sellerId: user.uid,
      status: "pending",
      createdAt: serverTimestamp()
    });

    form.reset();
    message.textContent =
      "Product owner ko approval ke liye bhej diya gaya hai.";
  } catch (error) {
    console.error(error);
    message.textContent =
      "Submit nahi hua. Firebase setup aur permissions check karein.";
  } finally {
    submitButton.disabled = false;
  }
});
