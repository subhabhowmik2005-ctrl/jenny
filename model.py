# import os
# import pyaudio
# import time
# import webbrowser
# import speech_recognition as sr
# import asyncio
# import edge_tts
# import tempfile
# import pygame
# import threading
# from google import genai
# from langdetect import detect

# # =========================
# # INIT AUDIO ENGINE
# # =========================

# pygame.mixer.init()

# def stop_speaking():
#     if pygame.mixer.music.get_busy():
#         pygame.mixer.music.stop()

# def speak(text, lang="english"):

#     if not text.strip():
#         return

#     stop_speaking()
#     print("JENNY:", text)

#     threading.Thread(
#         target=lambda: asyncio.run(_speak_async(text, lang)),
#         daemon=True
#     ).start()


# async def _speak_async(text, lang):

#     text = text.replace("\n", " ").replace("*", "").replace("#", "")

#     voice_map = {
#         "english": "en-IN-NeerjaNeural",
#         "hindi": "hi-IN-SwaraNeural",
#         "bengali": "bn-IN-TanishaaNeural"
#     }

#     voice = voice_map.get(lang, "en-IN-NeerjaNeural")

#     with tempfile.NamedTemporaryFile(delete=False, suffix=".mp3") as tmp:
#         filename = tmp.name

#     communicate = edge_tts.Communicate(
#         text=text,
#         voice=voice,
#         rate="+4%",
#         volume="+5%"
#     )

#     await communicate.save(filename)

#     pygame.mixer.music.stop()
#     pygame.mixer.music.load(filename)
#     pygame.mixer.music.play()

#     while pygame.mixer.music.get_busy():
#         await asyncio.sleep(0.1)

#     try:
#         os.remove(filename)
#     except:
#         pass


# # =========================
# # LOAD API
# # =========================

# api_key = "AIzaSyAEPkOdtxIgvKwanwhxmtgnPdbww8CZe7A"

# client = genai.Client(api_key=api_key)

# system_prompt = (
#     "You are Jenny, a helpful AI assistant. "
#     "Speak naturally like a human."
# )

# conversation_history = ""


# def update_memory(user, reply):
#     global conversation_history
#     conversation_history += f"\nUser: {user}\nJenny: {reply}"
#     lines = conversation_history.split("\n")
#     conversation_history = "\n".join(lines[-12:])


# # =========================
# # SPEECH RECOGNITION
# # =========================

# recognizer = sr.Recognizer()
# recognizer.pause_threshold = 1.0


# def listen():

#     with sr.Microphone() as source:

#         print("\nListening...")

#         try:

#             audio = recognizer.listen(source)

#             command = recognizer.recognize_google(audio, language="en-IN").lower()

#             print("USER:", command)

#             try:
#                 lang_code = detect(command)

#                 if lang_code == "bn":
#                     lang = "bengali"

#                 elif lang_code == "hi":
#                     lang = "hindi"

#                 else:
#                     lang = "english"

#             except:
#                 lang = "english"

#             return command, lang

#         except:
#             return "", "english"

# # =========================
# # AI
# # =========================

# def ask_ai(question, lang):

#     try:

#         language_instruction = {
#             "english": "Reply in English.",
#             "hindi": "Reply in Hindi.",
#             "bengali": "Reply in Bengali."
#         }

#         full_prompt = (
#             system_prompt
#             + "\nConversation:\n"
#             + conversation_history
#             + f"\nUser: {question}\n"
#             + language_instruction.get(lang)
#             + "\nJenny:"
#         )

#         response = client.models.generate_content(
#             model="models/gemini-2.5-flash",
#             contents=full_prompt,
#             config={
#                 "temperature": 0.8,
#                 "max_output_tokens": 160
#             }
#         )

#         reply = response.text if hasattr(response, "text") else str(response)

#         update_memory(question, reply)

#         return reply

#     except Exception as e:
#         print("AI ERROR:", e)
#         return "Something went wrong."


# # =========================
# # BROWSER FUNCTIONS
# # =========================

# def open_browser():
#     webbrowser.open("https://www.google.com")


# def open_new_tab():
#     webbrowser.open_new_tab("https://www.google.com")


# def search_web(query):
#     url = f"https://www.google.com/search?q={query}"
#     webbrowser.open(url)


# # =========================
# # COMMAND HANDLER
# # =========================

# def respond(command, lang):

#     stop_speaking()

#     if any(x in command for x in ["exit", "shutdown", "stop assistant"]):
#         speak("Alright. Shutting down now.", lang)
#         time.sleep(1)
#         os._exit(0)

#     elif "open browser" in command:
#         speak("Opening your browser.", lang)
#         open_browser()

#     elif "new tab" in command:
#         speak("Opening a new tab.", lang)
#         open_new_tab()

#     elif "search" in command:

#         query = command.replace("search", "").strip()

#         if query:
#             speak(f"Searching for {query}", lang)
#             search_web(query)
#         else:
#             speak("What would you like me to search for?", lang)

#     elif "time" in command:
#         speak(f"It's {time.strftime('%I:%M %p')}", lang)

#     else:
#         reply = ask_ai(command, lang)
#         speak(reply, lang)


# # =========================
# # STARTUP
# # =========================

# def main():

#     speak("Hey, I'm online and ready.", "english")

#     while True:

#         command, lang = listen()

#         if command:
#             respond(command, lang)


# if __name__ == "__main__":
#     main()
from copyreg import pickle  
import pickle
import os
import pyaudio
import time
import webbrowser
import speech_recognition as sr
import asyncio
import edge_tts
import tempfile
import pygame
import threading
from google import genai

# =========================
# INIT AUDIO ENGINE
# =========================

pygame.mixer.init()

def stop_speaking():
    if pygame.mixer.music.get_busy():
        pygame.mixer.music.stop()


def speak(text, lang="english"):

    if not text.strip():
        return

    stop_speaking()
    print("JENNY:", text)

    threading.Thread(
        target=lambda: asyncio.run(_speak_async(text, lang)),
        daemon=True
    ).start()


async def _speak_async(text, lang):

    text = text.replace("\n", " ").replace("*", "").replace("#", "")

    voice_map = {
        "english": "en-IN-NeerjaNeural",
        "hindi": "hi-IN-SwaraNeural",
        "bengali": "bn-IN-TanishaaNeural"
    }

    voice = voice_map.get(lang, "en-IN-NeerjaNeural")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp3") as tmp:
        filename = tmp.name

    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate="+4%",
        volume="+5%"
    )

    await communicate.save(filename)

    pygame.mixer.music.load(filename)
    pygame.mixer.music.play()

    while pygame.mixer.music.get_busy():
        await asyncio.sleep(0.1)

    try:
        os.remove(filename)
    except:
        pass


# =========================
# GEMINI API
# =========================

API_KEY = "AIzaSyAEPkOdtxIgvKwanwhxmtgnPdbww8CZe7A"

client = genai.Client(api_key=API_KEY)

system_prompt = (
    "You are Jenny, a helpful AI assistant. "
    "Reply in the same language the user speaks."
)

conversation_history = ""


def update_memory(user, reply):
    global conversation_history
    conversation_history += f"\nUser: {user}\nJenny: {reply}"
    lines = conversation_history.split("\n")
    conversation_history = "\n".join(lines[-12:])


# =========================
# SPEECH RECOGNITION
# =========================

recognizer = sr.Recognizer()
recognizer.pause_threshold = 1


def listen():

    with sr.Microphone() as source:

        print("\nListening...")

        audio = recognizer.listen(source)

        try:
            command = recognizer.recognize_google(audio, language="en-IN").lower()
            print("USER:", command)
            return command, "english"
        except:
            pass

        try:
            command = recognizer.recognize_google(audio, language="hi-IN").lower()
            print("USER:", command)
            return command, "hindi"
        except:
            pass

        try:
            command = recognizer.recognize_google(audio, language="bn-IN").lower()
            print("USER:", command)
            return command, "bengali"
        except:
            pass

        return "", "english"


# =========================
# AI FUNCTION (FIXED)
# =========================


# import time

def ask_ai(question, lang):

    language_instruction = {
        "english": "Reply in English.",
        "hindi": "Reply in Hindi.",
        "bengali": "Reply in Bengali."
    }

    full_prompt = (
        system_prompt
        + "\nConversation:\n"
        + conversation_history
        + f"\nUser: {question}\n"
        + language_instruction.get(lang, "Reply in English.")
        + "\nJenny:"
    )

    while True:
        try:

            response = client.models.generate_content(
                model="gemini-2.5-flash",   # upgraded model
                contents=full_prompt,
                config={
                    "temperature": 0.7,
                    "max_output_tokens": 200
                }
            )

            reply = response.text if hasattr(response, "text") else str(response)

            update_memory(question, reply)

            return reply

        except Exception as e:

            print("AI ERROR:", e)

            if "429" in str(e):
                print("Rate limit reached. Waiting 30 seconds...")
                time.sleep(30)
                continue

            return "Sorry, I cannot connect to AI right now."

# =========================
# BROWSER FUNCTIONS
# =========================

def open_browser():
    webbrowser.open("https://www.google.com")


def open_new_tab():
    webbrowser.open_new_tab("https://www.google.com")


def search_web(query):
    url = f"https://www.google.com/search?q={query}"
    webbrowser.open(url)


# =========================
# COMMAND HANDLER
# =========================

def respond(command, lang):

    stop_speaking()

    if "exit" in command or "shutdown" in command:
        speak("Shutting down.", lang)
        time.sleep(1)
        os._exit(0)

    elif "open browser" in command:
        speak("Opening browser.", lang)
        open_browser()

    elif "new tab" in command:
        speak("Opening new tab.", lang)
        open_new_tab()

    elif "search" in command:

        query = command.replace("search", "").strip()

        if query:
            speak(f"Searching {query}", lang)
            search_web(query)
        else:
            speak("What should I search?", lang)

    elif "time" in command:
        speak(f"It's {time.strftime('%I:%M %p')}", lang)

    else:

        reply = ask_ai(command, lang)
        speak(reply, lang)


# =========================
# STARTUP
# =========================

def main():

    speak("Hey, I'm online and ready.", "english")

    while True:

        command, lang = listen()

        if command:
            respond(command, lang)


if __name__ == "__main__":
    main()
with open ('model.pkl', "wb") as file:
                  pickle.dump(listen, file)      