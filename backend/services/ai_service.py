import os
import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def extract_resume_data(text: str) -> dict:
    try:
        system_prompt = """
        You are a resume parser. Extract the following fields from the resume text text:
        - Name
        - Email
        - Phone Number
        - Skills (as a list)
        - Years of Experience
        - Education (degree, major, institution)
        - Current/Last Job
        - Companies Worked At (as a list)
        
        Return the result correctly formatted as a JSON object. 
        Do not include markdown formatting (like ```json), just the raw JSON string.
        If a field is not found, use null or "Not Found".
        """

        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": text}
            ],
            temperature=0
        )
        
        gpt_response = response.choices[0].message.content.strip()
        
        if gpt_response.startswith("```"):
            gpt_response = gpt_response.strip("`").replace("json", "").strip()

        parsed_data = json.loads(gpt_response)
        return parsed_data

    except Exception as e:
        print(f"OpenAI Error: {e}")
        raise e
