$(document).ready(function () {
    // Set active sidebar link
    $(".sideBarli").removeClass("activeLi");
    $(".doctorCategoriesSideA").addClass("activeLi");

    let faqCategories = [];

    // Fetch FAQ categories to populate dropdowns, if needed
    $.getJSON(`${domainUrl}getFaqCats`).done(function (data) {
        faqCategories = data.data;
    }).fail(function(jqxhr, textStatus, error) {
        console.error("Failed to fetch FAQ categories: " + textStatus + ", " + error);
    });

    // Initialize the Doctor Categories table
    $("#categoriesTable").dataTable({
        dom: "Bfrtip",
        buttons: ["copy", "csv", "excel", "pdf", "print"],
        processing: true,
        serverSide: true,
        serverMethod: "post",
        aaSorting: [[0, "desc"]],
        columnDefs: [
            {
                // Ensure targets match the 4 columns in the HTML table header
                targets: [0, 1, 2, 3,4],
                orderable: false,
            },
        ],
        ajax: {
            url: `${domainUrl}fetchDoctorCatsList`,
            error: (error) => {
                console.error("DataTables Categories Error:", error);
                iziToast.error({
                    title: strings.error,
                    message: strings.failedToLoadData,
                    position: "topRight",
                });
            },
        },
    });

    // Initialize the Suggestions table
    $("#suggestionsTable").dataTable({
        dom: "Bfrtip",
        buttons: ["copy", "csv", "excel", "pdf", "print"],
        processing: true,
        serverSide: true,
        serverMethod: "post",
        aaSorting: [[0, "desc"]],
        columnDefs: [
            {
                // Correctly matches the 3 columns in the HTML table header
                targets: [0, 1, 2],
                orderable: false,
            },
        ],
        ajax: {
            url: `${domainUrl}fetchDoctorCatSuggestionsList`,
            error: (error) => {
                console.error("DataTables Suggestions Error:", error);
                iziToast.error({
                    title: strings.error,
                    message: strings.failedToLoadData,
                    position: "topRight",
                });
            },
        },
    });

    // Handle form submissions using a reusable function
    function handleFormSubmission(formId, url, successCallback) {
        $(formId).on("submit", function (event) {
            event.preventDefault();
            $(".loader").show();

            if (user_type === "1") {
                const formData = new FormData($(this)[0]);
                $.ajax({
                    url: url,
                    type: "POST",
                    data: formData,
                    dataType: "json",
                    contentType: false,
                    cache: false,
                    processData: false,
                    success: function (response) {
                        $(".loader").hide();
                        successCallback(response);
                        iziToast.success({
                            title: strings.success,
                            message: strings.operationSuccessful,
                            position: "topRight",
                        });
                    },
                    error: (error) => {
                        $(".loader").hide();
                        console.error("AJAX Error:", JSON.stringify(error));
                        iziToast.error({
                            title: strings.error,
                            message: strings.operationFailed,
                            position: "topRight",
                        });
                    },
                });
            } else {
                $(".loader").hide();
                iziToast.error({
                    title: strings.error,
                    message: strings.youAreTester,
                    position: "topRight",
                });
            }
        });
    }

    // Add Category Form
    handleFormSubmission("#addCatForm", `${domainUrl}addDoctorCat`, function () {
        $("#addCatModal").modal("hide");
        $("#addCatForm").trigger("reset");
        $("#categoriesTable").DataTable().ajax.reload(null, false);
    });

    // Edit Category Form
    handleFormSubmission("#editCatForm", `${domainUrl}editDoctorCat`, function () {
        $("#editCatModal").modal("hide");
        $("#editCatForm").trigger("reset");
        $("#categoriesTable").DataTable().ajax.reload(null, false);
    });

    // Reusable function for delete confirmation and action
    function handleDeleteAction(tableId, deleteUrlEndpoint) {
        $(tableId).on("click", ".delete", function (event) {
            event.preventDefault();
            const id = $(this).attr("rel");
            
            swal({
                title: strings.doYouReallyWantToContinue,
                icon: "warning",
                buttons: true,
                dangerMode: true,
            }).then((isConfirm) => {
                if (isConfirm) {
                    if (user_type === "1") {
                        const url = `${domainUrl}${deleteUrlEndpoint}/` + id;
                        $.getJSON(url).done(function () {
                            $(tableId).DataTable().ajax.reload(null, false);
                            iziToast.success({
                                title: strings.success,
                                message: strings.operationSuccessful,
                                position: "topRight",
                            });
                        }).fail(function(jqxhr, textStatus, error) {
                            console.error("Delete failed: " + textStatus + ", " + error);
                            iziToast.error({
                                title: strings.error,
                                message: strings.operationFailed,
                                position: "topRight",
                            });
                        });
                    } else {
                        iziToast.error({
                            title: strings.error,
                            message: strings.youAreTester,
                            position: "topRight",
                        });
                    }
                }
            });
        });
    }

    // Handle delete for both tables
    handleDeleteAction("#suggestionsTable", "deleteDoctorCatSuggestion");
    handleDeleteAction("#categoriesTable", "deleteDoctorCat");

    // Populate the Edit Category modal
    $("#categoriesTable").on("click", ".edit", function (event) {
        event.preventDefault();
        const title = $(this).data("title");
        const telugu_title = $(this).data("telugu_title");
        const priority = $(this).data("priority");
        const id = $(this).attr("rel");

        $("#editCatId").val(id);
        $("#editCatTitle").val(title);
        $("#editCatTeluguTitle").val(telugu_title);
        $("#editCatPriority").val(priority);
        $("#editCatModal").modal("show");


    });
});