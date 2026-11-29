import streamlit as st
import math

# ---------------- PAGE CONFIG ----------------
st.set_page_config(
    page_title="Smart Calculator",
    page_icon="🧮",
    layout="wide"
)

# ---------------- CUSTOM CSS ----------------
st.markdown("""
<style>
    .main {
        background-color: #f8fafc;
    }

    .title {
        text-align: center;
        font-size: 42px;
        font-weight: 700;
        margin-bottom: 5px;
    }

    .subtitle {
        text-align: center;
        color: #64748b;
        font-size: 18px;
        margin-bottom: 30px;
    }

    .result-box {
        padding: 20px;
        border-radius: 12px;
        background-color: #eef2ff;
        border: 1px solid #c7d2fe;
        text-align: center;
        font-size: 28px;
        font-weight: 600;
        margin-top: 15px;
    }

    .section-title {
        font-size: 25px;
        font-weight: 600;
        margin-bottom: 15px;
    }
</style>
""", unsafe_allow_html=True)

# ---------------- SESSION STATE ----------------
if "history" not in st.session_state:
    st.session_state.history = []

# ---------------- HEADER ----------------
st.markdown('<div class="title">🧮 Smart Calculator</div>', unsafe_allow_html=True)
st.markdown(
    '<div class="subtitle">All-in-one calculator for everyday, academic and financial calculations</div>',
    unsafe_allow_html=True
)

# ---------------- SIDEBAR ----------------
st.sidebar.title("🧮 Calculator Menu")

calculator = st.sidebar.radio(
    "Select Calculator",
    [
        "Basic Calculator",
        "Scientific Calculator",
        "Percentage Calculator",
        "GPA Calculator",
        "EMI Calculator",
        "Unit Converter",
        "Calculation History"
    ]
)

st.sidebar.markdown("---")
st.sidebar.info("Smart Calculator\nBuilt with Python & Streamlit")

# =========================================================
# BASIC CALCULATOR
# =========================================================

if calculator == "Basic Calculator":

    st.markdown("### 🔢 Basic Calculator")

    col1, col2 = st.columns(2)

    with col1:
        num1 = st.number_input(
            "Enter first number",
            value=0.0
        )

    with col2:
        num2 = st.number_input(
            "Enter second number",
            value=0.0
        )

    operation = st.selectbox(
        "Select operation",
        ["Addition (+)", "Subtraction (-)", "Multiplication (×)", "Division (÷)"]
    )

    if st.button("Calculate", use_container_width=True):

        if operation == "Addition (+)":
            result = num1 + num2
            expression = f"{num1} + {num2}"

        elif operation == "Subtraction (-)":
            result = num1 - num2
            expression = f"{num1} - {num2}"

        elif operation == "Multiplication (×)":
            result = num1 * num2
            expression = f"{num1} × {num2}"

        else:
            if num2 == 0:
                st.error("Cannot divide by zero.")
                result = None
                expression = ""
            else:
                result = num1 / num2
                expression = f"{num1} ÷ {num2}"

        if result is not None:
            st.markdown(
                f'<div class="result-box">Result: {result}</div>',
                unsafe_allow_html=True
            )

            st.session_state.history.append(
                f"{expression} = {result}"
            )

# =========================================================
# SCIENTIFIC CALCULATOR
# =========================================================

elif calculator == "Scientific Calculator":

    st.markdown("### 🔬 Scientific Calculator")

    number = st.number_input(
        "Enter number",
        value=0.0
    )

    operation = st.selectbox(
        "Select operation",
        [
            "Square",
            "Square Root",
            "Cube",
            "Power",
            "Sin",
            "Cos",
            "Tan",
            "Log10",
            "Natural Log",
            "Factorial"
        ]
    )

    power = 2

    if operation == "Power":
        power = st.number_input(
            "Enter power",
            value=2.0
        )

    if st.button("Calculate", use_container_width=True):

        try:

            if operation == "Square":
                result = number ** 2

            elif operation == "Square Root":
                if number < 0:
                    st.error("Square root of a negative number is not available.")
                    result = None
                else:
                    result = math.sqrt(number)

            elif operation == "Cube":
                result = number ** 3

            elif operation == "Power":
                result = number ** power

            elif operation == "Sin":
                result = math.sin(math.radians(number))

            elif operation == "Cos":
                result = math.cos(math.radians(number))

            elif operation == "Tan":
                result = math.tan(math.radians(number))

            elif operation == "Log10":
                if number <= 0:
                    st.error("Logarithm requires a positive number.")
                    result = None
                else:
                    result = math.log10(number)

            elif operation == "Natural Log":
                if number <= 0:
                    st.error("Natural logarithm requires a positive number.")
                    result = None
                else:
                    result = math.log(number)

            elif operation == "Factorial":

                if number < 0 or number != int(number):
                    st.error("Factorial requires a non-negative whole number.")
                    result = None
                else:
                    result = math.factorial(int(number))

            if result is not None:

                st.markdown(
                    f'<div class="result-box">Result: {result}</div>',
                    unsafe_allow_html=True
                )

                st.session_state.history.append(
                    f"{operation}({number}) = {result}"
                )

        except Exception as e:
            st.error(f"Calculation error: {e}")

# =========================================================
# PERCENTAGE CALCULATOR
# =========================================================

elif calculator == "Percentage Calculator":

    st.markdown("### 📊 Percentage Calculator")

    option = st.selectbox(
        "Choose calculation",
        [
            "Percentage of a Number",
            "Percentage Change",
            "What Percentage is A of B?"
        ]
    )

    if option == "Percentage of a Number":

        percentage = st.number_input(
            "Percentage (%)",
            value=10.0
        )

        number = st.number_input(
            "Number",
            value=100.0
        )

        if st.button("Calculate", use_container_width=True):

            result = (percentage / 100) * number

            st.markdown(
                f'<div class="result-box">{percentage}% of {number} = {result}</div>',
                unsafe_allow_html=True
            )

            st.session_state.history.append(
                f"{percentage}% of {number} = {result}"
            )

    elif option == "Percentage Change":

        old_value = st.number_input(
            "Original Value",
            value=100.0
        )

        new_value = st.number_input(
            "New Value",
            value=120.0
        )

        if st.button("Calculate", use_container_width=True):

            if old_value == 0:
                st.error("Original value cannot be zero.")
            else:
                result = ((new_value - old_value) / old_value) * 100

                st.markdown(
                    f'<div class="result-box">Percentage Change: {result:.2f}%</div>',
                    unsafe_allow_html=True
                )

                st.session_state.history.append(
                    f"Percentage change = {result:.2f}%"
                )

    else:

        value_a = st.number_input(
            "Value A",
            value=25.0
        )

        value_b = st.number_input(
            "Value B",
            value=100.0
        )

        if st.button("Calculate", use_container_width=True):

            if value_b == 0:
                st.error("Value B cannot be zero.")
            else:
                result = (value_a / value_b) * 100

                st.markdown(
                    f'<div class="result-box">{value_a} is {result:.2f}% of {value_b}</div>',
                    unsafe_allow_html=True
                )

# =========================================================
# GPA CALCULATOR
# =========================================================

elif calculator == "GPA Calculator":

    st.markdown("### 🎓 GPA Calculator")

    st.write("Enter your course grades and credit hours.")

    number_of_courses = st.number_input(
        "Number of Courses",
        min_value=1,
        max_value=10,
        value=5,
        step=1
    )

    total_points = 0.0
    total_credits = 0.0

    grade_points = {
        "A": 4.0,
        "A-": 3.7,
        "B+": 3.3,
        "B": 3.0,
        "B-": 2.7,
        "C+": 2.3,
        "C": 2.0,
        "C-": 1.7,
        "D": 1.0,
        "F": 0.0
    }

    for i in range(int(number_of_courses)):

        col1, col2 = st.columns(2)

        with col1:
            grade = st.selectbox(
                f"Course {i + 1} Grade",
                list(grade_points.keys()),
                key=f"grade_{i}"
            )

        with col2:
            credits = st.number_input(
                f"Course {i + 1} Credit Hours",
                min_value=1.0,
                max_value=6.0,
                value=3.0,
                step=1.0,
                key=f"credit_{i}"
            )

        total_points += grade_points[grade] * credits
        total_credits += credits

    if st.button("Calculate GPA", use_container_width=True):

        if total_credits == 0:
            st.error("Credit hours cannot be zero.")
        else:

            gpa = total_points / total_credits

            st.markdown(
                f'<div class="result-box">Your GPA: {gpa:.2f} / 4.00</div>',
                unsafe_allow_html=True
            )

# =========================================================
# EMI CALCULATOR
# =========================================================

elif calculator == "EMI Calculator":

    st.markdown("### 💰 EMI Calculator")

    principal = st.number_input(
        "Loan Amount",
        min_value=0.0,
        value=500000.0
    )

    annual_rate = st.number_input(
        "Annual Interest Rate (%)",
        min_value=0.0,
        value=10.0
    )

    years = st.number_input(
        "Loan Period (Years)",
        min_value=1,
        max_value=50,
        value=5
    )

    if st.button("Calculate EMI", use_container_width=True):

        monthly_rate = annual_rate / 12 / 100
        months = years * 12

        if monthly_rate == 0:

            emi = principal / months

        else:

            emi = (
                principal
                * monthly_rate
                * (1 + monthly_rate) ** months
            ) / (
                (1 + monthly_rate) ** months - 1
            )

        total_payment = emi * months
        total_interest = total_payment - principal

        col1, col2, col3 = st.columns(3)

        col1.metric("Monthly EMI", f"{emi:,.2f}")
        col2.metric("Total Payment", f"{total_payment:,.2f}")
        col3.metric("Total Interest", f"{total_interest:,.2f}")

        st.session_state.history.append(
            f"EMI = {emi:,.2f}"
        )

# =========================================================
# UNIT CONVERTER
# =========================================================

elif calculator == "Unit Converter":

    st.markdown("### 📏 Unit Converter")

    conversion_type = st.selectbox(
        "Conversion Type",
        [
            "Kilometers to Miles",
            "Miles to Kilometers",
            "Meters to Feet",
            "Feet to Meters",
            "Celsius to Fahrenheit",
            "Fahrenheit to Celsius",
            "Kilograms to Pounds",
            "Pounds to Kilograms"
        ]
    )

    value = st.number_input(
        "Enter value",
        value=1.0
    )

    if st.button("Convert", use_container_width=True):

        if conversion_type == "Kilometers to Miles":
            result = value * 0.621371

        elif conversion_type == "Miles to Kilometers":
            result = value * 1.60934

        elif conversion_type == "Meters to Feet":
            result = value * 3.28084

        elif conversion_type == "Feet to Meters":
            result = value * 0.3048

        elif conversion_type == "Celsius to Fahrenheit":
            result = (value * 9 / 5) + 32

        elif conversion_type == "Fahrenheit to Celsius":
            result = (value - 32) * 5 / 9

        elif conversion_type == "Kilograms to Pounds":
            result = value * 2.20462

        elif conversion_type == "Pounds to Kilograms":
            result = value * 0.453592

        st.markdown(
            f'<div class="result-box">Result: {result:.4f}</div>',
            unsafe_allow_html=True
        )

        st.session_state.history.append(
            f"{conversion_type}: {value} = {result:.4f}"
        )

# =========================================================
# HISTORY
# =========================================================

elif calculator == "Calculation History":

    st.markdown("### 🕘 Calculation History")

    if len(st.session_state.history) == 0:

        st.info("No calculations yet.")

    else:

        for i, calculation in enumerate(
            reversed(st.session_state.history),
            start=1
        ):
            st.write(f"**{i}.** {calculation}")

        if st.button("Clear History"):

            st.session_state.history = []

            st.success("History cleared.")
