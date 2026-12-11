from pathlib import Path
import pickle
from typing import Literal, Optional

import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field


MODEL_PATH = Path(__file__).resolve().parent / "model" / "pipe.pkl"

with MODEL_PATH.open("rb") as model_file:
    model = pickle.load(model_file)


class Passenger(BaseModel):
    pclass: int = Field(ge=1, le=3)
    sex: Literal["female", "male"]
    age: Optional[float] = Field(default=None, ge=0)
    sibsp: int = Field(ge=0)
    parch: int = Field(ge=0)
    fare: float = Field(ge=0)
    embarked: Optional[Literal["C", "Q", "S"]] = None


class Prediction(BaseModel):
    prediction: int
    survived: bool
    survival_probability: float


app = FastAPI(
    title="Titanic Survival Prediction API",
    description="Predicts a passenger's survival using the trained Titanic pipeline.",
    version="1.0.0",
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/predict", response_model=Prediction)
def predict(passenger: Passenger) -> Prediction:
    features = pd.DataFrame(
        [
            {
                "Pclass": passenger.pclass,
                "Sex": passenger.sex,
                "Age": passenger.age,
                "SibSp": passenger.sibsp,
                "Parch": passenger.parch,
                "Fare": passenger.fare,
                "Embarked": passenger.embarked,
            }
        ]
    )

    prediction = int(model.predict(features)[0])
    classes = list(model.classes_)
    survived_probability = float(model.predict_proba(features)[0][classes.index(1)])

    return Prediction(
        prediction=prediction,
        survived=prediction == 1,
        survival_probability=survived_probability,
    )