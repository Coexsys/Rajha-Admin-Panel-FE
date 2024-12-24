import { useEffect, useState, useRef, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DocumentEditorContainerComponent,
  Toolbar,
} from "@syncfusion/ej2-react-documenteditor";
import { Dropdown, Input, message, Select } from "antd";
import type { MenuProps } from "antd";
import { FormLabel, Button } from "../../components/common";
import { IconEye } from "@tabler/icons-react";
import { GlobalContext } from "../../lib/context";
import request from "../../utils/request";

DocumentEditorContainerComponent.Inject(Toolbar);

const Assumption = () => {
  const { currentProject } = useContext(GlobalContext);
  const [locked, setLocked] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");
  const [assumptionId, setAssumptionId] = useState<string>("");
  const [saveLoading, setSaveLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const { id }: any = useParams();

  const blobToText = (blob: Blob) => {
    return new Promise((resolve, _) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result);
      };
      reader.readAsText(blob);
    });
  };

  const fetchAssumption = async (assumptionId: string) => {
    try {
      if (assumptionId === "create") {
        setAssumptionId("");
        setTitle("");
        setLocked(false);
        if (editorRef.current) {
          editorRef.current.refresh();
        }
        return;
      }

      const result: any = await request.post("assumptions/get", {
        assumptionId,
        projId: currentProject["project_id"],
      });

      if (result["assumption_id"]) {
        setAssumptionId(result["assumption_id"]);
        setTitle(result["assumption_title"]);
        if (editorRef.current) {
          editorRef.current.documentEditor.open(result["content"]);
        }
      } else {
        message.error("Invalid Assumption");
        navigate("/assumptions/create");
      }
    } catch (error: any) {
      message.error(error.message);
    }
  };

  const onToggleLock = () => {
    if (editorRef.current) {
      editorRef.current.documentEditor.isReadOnly = !locked;
      setLocked((prev) => !prev);
    }
  };

  const onDelete = async () => {
    try {
      setSaveLoading(true);
      await request.post("assumptions/delete", { assumptionId });
      navigate("/assumptions");
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const onSubmit = async () => {
    if (!title || title.trim() === "") {
      message.error("Title cannot be empty");
      return;
    }

    if (!editorRef.current) return;

    const blob = await editorRef.current.documentEditor.saveAsBlob("Sfdt");
    const content = await blobToText(blob);

    try {
      setSaveLoading(true);

      if (id === "create") {
        const response: any = await request.post("assumptions/create", {
          title,
          projId: currentProject["project_id"],
          content,
        });
        navigate(`/assumptions/${response["assumption_id"]}`);
      } else {
        await request.post("assumptions/update", {
          assumptionId,
          title,
          projId: currentProject["project_id"],
          content,
        });
        message.success("Saved");
      }
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const items: MenuProps["items"] = [
    {
      key: "1",
      label: (
        <div onClick={onToggleLock} style={{ width: 120 }}>
          {locked ? "Unlock" : "Lock"}
        </div>
      ),
    },
    {
      key: "2",
      label: (
        <div onClick={onDelete} style={{ width: 120 }}>
          Delete
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (editorRef.current) {
      // editorRef.current.documentEditor.documentName = "title here";
      editorRef.current.documentEditor.pageOutline = "#E0E0E0";
      editorRef.current.documentEditor.acceptTab = true;
      editorRef.current.documentEditor.resize();
      editorRef.current.documentChange = () => {
        if (editorRef.current) {
          editorRef.current!.documentEditor.focusIn();
        }
      };
    }

    fetchAssumption(id);
  }, [id]);

  let editorRef = useRef<DocumentEditorContainerComponent>(null);

  return (
    <div className="d-flex flex-column py-4 h-full overflow-hidden">
      <p className="mb-6 text-secondary nogrow noshrink title">
        {currentProject["project_name"]}
      </p>

      <div className="d-flex justify-between items-center mb-4 nogrow noshrink">
        <div className="d-flex items-center gap-2">
          {id !== "create" && (
            <FormLabel label="Assumption ID">
              <Input value={assumptionId} disabled={true} />
            </FormLabel>
          )}
          <FormLabel label="Title">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={locked ? true : saveLoading}
            />
          </FormLabel>
          {!locked && (
            <Button onClick={onSubmit} loading={saveLoading}>
              {id === "create" ? "Create" : "Save"}
            </Button>
          )}
        </div>

        {id !== "create" && (
          <Dropdown menu={{ items }} trigger={["click"]}>
            <div className="d-grid-center bg-secondary border w-8 h-8 cursor-pointer round-6">
              <IconEye color="#fff" size={20} />
            </div>
          </Dropdown>
        )}
      </div>

      <div className="flex-auto overflow-auto">
        <DocumentEditorContainerComponent
          ref={editorRef}
          height="100%"
          serviceUrl="https://services.syncfusion.com/react/production/api/documenteditor/"
          enableToolbar={true}
          locale="en-US"
        />
      </div>
    </div>
  );
};

export default Assumption;
